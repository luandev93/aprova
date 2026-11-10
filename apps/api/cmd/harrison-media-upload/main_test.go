package main

import (
 "archive/zip"
 "crypto/sha256"
 "encoding/hex"
 "encoding/json"
 "bytes"
 "image"
 "image/color"
 "image/png"
 "os"
 "path/filepath"
 "testing"

 "github.com/luandev93/aprova/apps/api/internal/harrisonmedia"
)

func writeZip(t *testing.T, corrupt bool, badHash bool) string {
 t.Helper()
 path:=filepath.Join(t.TempDir(),"figures.zip")
 dst,err:=os.Create(path);if err!=nil{t.Fatal(err)}
 writer:=zip.NewWriter(dst)
 figs,err:=harrisonmedia.All();if err!=nil{t.Fatal(err)}
 hashes:=map[string]string{}
 links:=map[string][]string{}
 for i,f:=range figs {
  entry,err:=writer.Create("imagens/"+f.ID+".png");if err!=nil{t.Fatal(err)}
  var data []byte
  if corrupt && i==0 {data=[]byte("not an image")} else {
   img:=image.NewRGBA(image.Rect(0,0,40,40))
   img.Set(1,1,color.RGBA{R:44,G:77,B:170,A:255})
   var buf bytes.Buffer
   if err=png.Encode(&buf,img);err!=nil{t.Fatal(err)}
   data=buf.Bytes()
  }
  if _,err=entry.Write(data);err!=nil{t.Fatal(err)}
  sum:=sha256.Sum256(data)
  hashes[f.ID]=hex.EncodeToString(sum[:])
  links[f.SourceID]=append(links[f.SourceID],"imagens/"+f.ID+".png")
 }
 if badHash {hashes[figs[0].ID]="0000000000000000000000000000000000000000000000000000000000000000"}
 manifest:=map[string]any{"schema":"aprova.harrison20e.figure-package-qa.v2","sha256_by_figure":hashes}
 for name,value:=range map[string]any{"validacao_figuras.json":manifest,"figuras_por_questao.json":links} {
  metadata,err:=writer.Create(name);if err!=nil{t.Fatal(err)}
  if err=json.NewEncoder(metadata).Encode(value);err!=nil{t.Fatal(err)}
 }
 if err=writer.Close();err!=nil{t.Fatal(err)}
 if err=dst.Close();err!=nil{t.Fatal(err)}
 return path
}

func TestDryRunValidatesExactly119PNG(t *testing.T) {
 p:=writeZip(t,false,false)
 z,err:=zip.OpenReader(p);if err!=nil{t.Fatal(err)};defer z.Close()
 figs,err:=validatedArchive(z);if err!=nil{t.Fatal(err)}
 if len(figs)!=119{t.Fatalf("want 119 got %d",len(figs))}
}

func TestRejectsNonPNG(t *testing.T) {
 p:=writeZip(t,true,false)
 z,err:=zip.OpenReader(p);if err!=nil{t.Fatal(err)};defer z.Close()
 if _,err=validatedArchive(z);err==nil{t.Fatal("corrupt media ZIP accepted")}
}

func TestRejectsChecksumMismatchDespiteValidPNG(t *testing.T) {
 p:=writeZip(t,false,true)
 z,err:=zip.OpenReader(p);if err!=nil{t.Fatal(err)};defer z.Close()
 if _,err=validatedArchive(z);err==nil{t.Fatal("tampered checksum accepted")}
}

func TestCorrectedFigureCorpusCannotBeSubstitutedWithSyntheticPNG(t *testing.T) {
 p:=writeZip(t,false,false)
 z,err:=zip.OpenReader(p);if err!=nil{t.Fatal(err)};defer z.Close()
 imgs,err:=validatedArchive(z);if err!=nil{t.Fatal(err)}
 if err:=verifyTrustedFigureCorpus(imgs);err==nil {
  t.Fatal("synthetic 119-PNG package should fail pinned trusted corpus root")
 }
}

func TestFigureCorpusRootIsOrderIndependentAndContentSensitive(t *testing.T) {
 imgs:=[]imageFile{
  {Figure:harrisonmedia.Figure{ID:"I-47"},SHA256:"bbb"},
  {Figure:harrisonmedia.Figure{ID:"I-43"},SHA256:"aaa"},
 }
 original:=figureCorpusRoot(imgs)
 imgs[0],imgs[1]=imgs[1],imgs[0]
 if figureCorpusRoot(imgs)!=original {t.Fatal("root must be sorted by figure ID")}
 imgs[1].SHA256="modified"
 if figureCorpusRoot(imgs)==original {t.Fatal("changed content must alter corpus root")}
}

func TestStagingAllowlistExactMatch(t *testing.T) {
 if !csvContains("study-1,study-2","study-2") {t.Fatal("valid staging bucket rejected")}
 if csvContains("study-1,study-2","study") {t.Fatal("substring bucket was accepted")}
}
