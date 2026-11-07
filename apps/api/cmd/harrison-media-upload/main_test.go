package main

import (
 "archive/zip"
 "image"
 "image/color"
 "image/png"
 "os"
 "path/filepath"
 "testing"

 "github.com/luandev93/aprova/apps/api/internal/harrisonmedia"
)

func writeZip(t *testing.T, corrupt bool) string {
 t.Helper()
 path:=filepath.Join(t.TempDir(),"figures.zip")
 dst,err:=os.Create(path);if err!=nil{t.Fatal(err)}
 writer:=zip.NewWriter(dst)
 figs,err:=harrisonmedia.All();if err!=nil{t.Fatal(err)}
 for i,f:=range figs {
  entry,err:=writer.Create("imagens/"+f.ID+".png");if err!=nil{t.Fatal(err)}
  if corrupt && i==0 {if _,err=entry.Write([]byte("not an image"));err!=nil{t.Fatal(err)};continue}
  img:=image.NewRGBA(image.Rect(0,0,40,40))
  img.Set(1,1,color.RGBA{R:44,G:77,B:170,A:255})
  if err=png.Encode(entry,img);err!=nil{t.Fatal(err)}
 }
 if err=writer.Close();err!=nil{t.Fatal(err)}
 if err=dst.Close();err!=nil{t.Fatal(err)}
 return path
}

func TestDryRunValidatesExactly119PNG(t *testing.T) {
 p:=writeZip(t,false)
 z,err:=zip.OpenReader(p);if err!=nil{t.Fatal(err)};defer z.Close()
 figs,err:=validatedArchive(z);if err!=nil{t.Fatal(err)}
 if len(figs)!=119{t.Fatalf("want 119 got %d",len(figs))}
}

func TestRejectsNonPNG(t *testing.T) {
 p:=writeZip(t,true)
 z,err:=zip.OpenReader(p);if err!=nil{t.Fatal(err)};defer z.Close()
 if _,err=validatedArchive(z);err==nil{t.Fatal("corrupt media ZIP accepted")}
}

func TestStagingAllowlistExactMatch(t *testing.T) {
 if !csvContains("study-1,study-2","study-2") {t.Fatal("valid staging bucket rejected")}
 if csvContains("study-1,study-2","study") {t.Fatal("substring bucket was accepted")}
}
