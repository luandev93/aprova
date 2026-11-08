// harrison-media-upload loads validated figures from a corrected ZIP into a
// PRIVATE GCS bucket. The default mode is offline dry-run and never writes.
package main

import (
 "archive/zip"
 "bytes"
 "context"
 "crypto/sha256"
 "encoding/hex"
 "encoding/json"
 "errors"
 "flag"
 "fmt"
 "image"
 _ "image/png"
 "io"
 "os"
 "sort"
 "strings"
 "time"

 "cloud.google.com/go/storage"
 "github.com/luandev93/aprova/apps/api/internal/harrisonmedia"
)

type imageFile struct {
 Figure harrisonmedia.Figure
 Data []byte
 SHA256 string
}

// Validate both the corrected-ZIP SHA manifest and the exact figure-to-question
// mapping before opening a GCS connection or uploading any bytes.
func archiveJSON(archive *zip.ReadCloser, name string, limit int64, output any) error {
 var found *zip.File
 for _,file:=range archive.File {
  if file.Name==name {
   if found!=nil{return fmt.Errorf("duplicate required metadata %s",name)}
   found=file
  }
 }
 if found==nil || found.UncompressedSize64==0 || found.UncompressedSize64>uint64(limit) {return fmt.Errorf("missing or invalid metadata %s",name)}
 stream,err:=found.Open();if err!=nil{return err};defer stream.Close()
 data,err:=io.ReadAll(io.LimitReader(stream,limit+1))
 if err!=nil || len(data)==0 || int64(len(data))>limit{return fmt.Errorf("invalid metadata %s",name)}
 return json.Unmarshal(data,output)
}

func validatedArchive(archive *zip.ReadCloser) ([]imageFile,error) {
 figures,err:=harrisonmedia.All();if err!=nil{return nil,err}
 var manifest struct {
  Schema string `json:"schema"`
  SHA256ByFigure map[string]string `json:"sha256_by_figure"`
 }
 if err=archiveJSON(archive,"validacao_figuras.json",262144,&manifest);err!=nil{return nil,err}
 if manifest.Schema!="aprova.harrison20e.figure-package-qa.v2" || len(manifest.SHA256ByFigure)!=119 {
  return nil,errors.New("incorrect corrected figure SHA-256 manifest")
 }
 var figureMapping map[string][]string
 if err=archiveJSON(archive,"figuras_por_questao.json",65536,&figureMapping);err!=nil{return nil,err}
 if len(figureMapping)!=118{return nil,fmt.Errorf("figure-to-question map incomplete: %d/118",len(figureMapping))}
 expected:=make(map[string]harrisonmedia.Figure,len(figures))
 for _,f:=range figures {expected["imagens/"+f.ID+".png"]=f}
 seen:=make(map[string]bool)
 out:=make([]imageFile,0,len(figures))
 for _,f:=range archive.File {
  if f.FileInfo().IsDir() {continue}
  figure,ok:=expected[f.Name]
  if !ok {
   // The corrected ZIP includes only these non-image reports in its root.
   switch f.Name {case "figuras.json","figuras_por_questao.json","validacao_figuras.json","figuras.csv","LEIA-ME.md":continue}
   return nil,fmt.Errorf("unexpected ZIP file %q",f.Name)
  }
  if seen[f.Name] {return nil,fmt.Errorf("duplicate asset %s",f.Name)}
  seen[f.Name]=true
  if f.UncompressedSize64==0 || f.UncompressedSize64>8<<20 {return nil,fmt.Errorf("unsafe image size: %s",f.Name)}
  reader,err:=f.Open();if err!=nil{return nil,err}
  data,err:=io.ReadAll(io.LimitReader(reader,(8<<20)+1));reader.Close()
  if err!=nil || len(data)==0 || len(data)>8<<20 {return nil,fmt.Errorf("invalid image %s",f.Name)}
  config,format,err:=image.DecodeConfig(bytes.NewReader(data))
  if err!=nil || format!="png" || config.Width<32 || config.Height<32 || config.Width>6000 || config.Height>6000 {
   return nil,fmt.Errorf("invalid PNG dimensions/format: %s",f.Name)
  }
  hash:=sha256.Sum256(data)
  digest:=hex.EncodeToString(hash[:])
  if manifest.SHA256ByFigure[figure.ID]!=digest {
   return nil,fmt.Errorf("SHA-256 mismatch on figure %s",figure.ID)
  }
  matched:=false
  for _,asset:=range figureMapping[figure.SourceID] {
   if asset==f.Name {matched=true;break}
  }
  if !matched{return nil,fmt.Errorf("question/figure association mismatch: %s -> %s",figure.SourceID,figure.ID)}
  out=append(out,imageFile{Figure:figure,Data:data,SHA256:digest})
 }
 if len(out)!=119 || len(seen)!=119{return nil,fmt.Errorf("incomplete figure package: %d/119",len(out))}
 expectedBySource:=make(map[string]map[string]bool)
 for _,figure:=range figures {
  if expectedBySource[figure.SourceID]==nil {expectedBySource[figure.SourceID]=map[string]bool{}}
  expectedBySource[figure.SourceID]["imagens/"+figure.ID+".png"]=true
 }
 for source,expectedNames:=range expectedBySource {
  actual:=figureMapping[source]
  if len(actual)!=len(expectedNames) {return nil,fmt.Errorf("incomplete figure association %s",source)}
  for _,path:=range actual {
   if !expectedNames[path] {return nil,fmt.Errorf("foreign figure linked to %s: %s",source,path)}
  }
 }
 return out,nil
}

// This checksum pins the 119 exact corrected PNGs supplied by the user.
// Canonical input: ASCII lines '<figure-id>:<image-sha256>\\n', sorted by ID.
// ZIP's self-reported SHA-256 values alone cannot protect against replacement
// of both an image and its JSON manifest.
const expectedHarrison20FigureCorpusRoot = "f7d24626205c33a2ace13f8e498b4e977edc149fb4e80a682f8032dfc13240cf"

func figureCorpusRoot(imgs []imageFile) string {
 lines:=make([]string,0,len(imgs))
 for _,f:=range imgs {
  lines=append(lines,f.Figure.ID+":"+f.SHA256+"\n")
 }
 sort.Strings(lines)
 digest:=sha256.Sum256([]byte(strings.Join(lines,"")))
 return hex.EncodeToString(digest[:])
}

func verifyTrustedFigureCorpus(imgs []imageFile) error {
 if len(imgs)!=119 || figureCorpusRoot(imgs)!=expectedHarrison20FigureCorpusRoot {
  return errors.New("figure package differs from the 119 reviewed PNGs; refusing storage upload")
 }
 return nil
}

func csvContains(list,value string) bool{
 for _,v:=range strings.Split(list,","){if strings.TrimSpace(v)==value && value!="" {return true}}
 return false
}

func upload(ctx context.Context, bucket string, imgs []imageFile) error {
 client,err:=storage.NewClient(ctx);if err!=nil{return err};defer client.Close()
 attrs,err:=client.Bucket(bucket).Attrs(ctx)
 if err!=nil{return fmt.Errorf("verify media bucket: %w",err)}
 if !attrs.UniformBucketLevelAccess.Enabled || attrs.PublicAccessPrevention!=storage.PublicAccessPreventionEnforced {
  return errors.New("refusing upload: bucket must enforce Uniform Bucket Level Access and Public Access Prevention")
 }
 inserted,skipped:=0,0
 for _,img:=range imgs {
  object:=client.Bucket(bucket).Object(harrisonmedia.ObjectName(img.Figure.ID))
  attrs,err:=object.Attrs(ctx)
  if err==nil {
   if attrs.ContentType!="image/png" || attrs.Size!=int64(len(img.Data)) ||
    attrs.Metadata["sha256"]!=img.SHA256 ||
    attrs.Metadata["source_id"]!="HARRISON20E:"+img.Figure.SourceID ||
    attrs.Metadata["figure_id"]!=img.Figure.ID ||
    attrs.Metadata["edition"]!="20th" {
    return fmt.Errorf("existing object differs; refuse overwrite: %s",img.Figure.ID)
   }
   skipped++;continue
  }
  if !errors.Is(err,storage.ErrObjectNotExist){return fmt.Errorf("inspect %s: %w",img.Figure.ID,err)}
  w:=object.If(storage.Conditions{DoesNotExist:true}).NewWriter(ctx)
  w.ContentType="image/png"
  w.Metadata=map[string]string{"sha256":img.SHA256,"source_id":"HARRISON20E:"+img.Figure.SourceID,"figure_id":img.Figure.ID,"edition":"20th"}
  if _,err=w.Write(img.Data);err!=nil{w.Close();return fmt.Errorf("upload %s: %w",img.Figure.ID,err)}
  if err=w.Close();err!=nil{return fmt.Errorf("finish %s: %w",img.Figure.ID,err)}
  inserted++
 }
 fmt.Printf("STAGING_UPLOAD_COMPLETE: %d uploaded, %d idempotently skipped, 119 expected\n",inserted,skipped)
 return nil
}

func main() {
 if err:=run();err!=nil{fmt.Fprintln(os.Stderr,"harrison-media-upload:",err);os.Exit(1)}
}

func run() error {
 path:=flag.String("zip","","corrected 119-image ZIP")
 bucket:=flag.String("bucket","","private staging Cloud Storage bucket")
 target:=flag.String("target","","must be staging for -apply")
 apply:=flag.Bool("apply",false,"upload to allowlisted private staging bucket; default is offline validation")
 flag.Parse()
 if *path=="" {return errors.New("-zip is required")}
 reader,err:=zip.OpenReader(*path);if err!=nil{return err};defer reader.Close()
 imgs,err:=validatedArchive(reader);if err!=nil{return err}
 if err:=verifyTrustedFigureCorpus(imgs);err!=nil{return err}
 size:=0
 for _,img:=range imgs{size+=len(img.Data)}
 fmt.Println("VALIDATED: 119 PNGs, 118 question IDs, ",size,"image bytes; package remains private")
 if !*apply {
  return json.NewEncoder(os.Stdout).Encode(map[string]any{"mode":"DRY_RUN_NO_UPLOAD","figures":len(imgs),"target":"none"})
 }
 if *target!="staging" || os.Getenv("HARRISON_MEDIA_TARGET")!="staging" {
  return errors.New("staging target must be explicitly set both in args and environment")
 }
 if *bucket=="" || !csvContains(os.Getenv("HARRISON_STAGING_MEDIA_BUCKETS"),*bucket) ||
  csvContains(os.Getenv("HARRISON_PRODUCTION_MEDIA_BUCKETS"),*bucket) ||
  strings.Contains(strings.ToLower(*bucket),"prod") {
  return errors.New("bucket not allowlisted as nonproduction")
 }
 ctx,cancel:=context.WithTimeout(context.Background(),20*time.Minute);defer cancel()
 return upload(ctx,*bucket,imgs)
}
