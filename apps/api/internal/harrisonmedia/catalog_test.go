package harrisonmedia

import "testing"

func TestCatalogCompletenessAndDoubleFigure(t *testing.T) {
    all,err:=All();if err!=nil{t.Fatal(err)}
    if len(all)!=119 {t.Fatalf("got %d figures",len(all))}
    unique:=map[string]struct{}{}
    for _,f:=range all {
        if _,ok:=unique[f.ID];ok {t.Fatalf("duplicate %s",f.ID)}
        unique[f.ID]=struct{}{}
        got,err:=ForSource("HARRISON20E:"+f.SourceID)
        if err!=nil || len(got)==0 {t.Fatalf("missing figure link for %s: %v",f.SourceID,err)}
    }
    both,err:=ForSource("HARRISON20E:VII-14")
    if err!=nil || len(both)!=2 || both[0].ID!="VII-14A" || both[1].ID!="VII-14B" {
        t.Fatalf("VII-14 expected A+B, got %+v, %v",both,err)
    }
    missing,_:=ForSource("HARRISON20E:X-1");if len(missing)!=0{t.Fatal("unexpected figure")}
}
