package harrisonmedia

import (
    "embed"
    "encoding/json"
    "fmt"
    "regexp"
    "sort"
    "sync"
)

type Figure struct {
    ID string `json:"id"`
    SourceID string `json:"source_id"`
    AltText string `json:"alt_text"`
}

//go:embed figures.json
var catalogFS embed.FS

var catalogOnce sync.Once
var catalog []Figure
var catalogErr error
var bySource map[string][]Figure
var validID = regexp.MustCompile(`^[IVX]+-[1-9][0-9]*[AB]?$`)

func All() ([]Figure,error) {
    catalogOnce.Do(func() {
        raw, err := catalogFS.ReadFile("figures.json")
        if err != nil {catalogErr=err;return}
        if err=json.Unmarshal(raw,&catalog);err!=nil {catalogErr=err;return}
        bySource=make(map[string][]Figure)
        names:=make(map[string]bool)
        for _,f:=range catalog {
            if !validID.MatchString(f.ID)||!validID.MatchString(f.SourceID)||names[f.ID]||f.AltText=="" {
                catalogErr=fmt.Errorf("invalid/duplicate Harrison figure mapping: %s",f.ID);return
            }
            names[f.ID]=true
            bySource["HARRISON20E:"+f.SourceID]=append(bySource["HARRISON20E:"+f.SourceID],f)
        }
        if len(catalog)!=119||len(bySource)!=118 {catalogErr=fmt.Errorf("incomplete Harrison figure catalog: %d figures / %d question IDs",len(catalog),len(bySource));return}
        for _,rows:=range bySource {sort.Slice(rows,func(i,j int)bool{return rows[i].ID<rows[j].ID})}
    })
    if catalogErr!=nil{return nil,catalogErr}
    return append([]Figure(nil),catalog...),nil
}

func ForSource(sourceRef string) ([]Figure,error) {
    _,err:=All()
    if err!=nil{return nil,err}
    return append([]Figure(nil),bySource[sourceRef]...),nil
}

func ObjectName(figID string) string {
    return "harrison20/figures/"+figID+".png"
}
