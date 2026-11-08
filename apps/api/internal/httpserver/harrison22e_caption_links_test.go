package httpserver

import (
    "strings"
    "testing"
)

func TestHarrison22ECaptionsOnlyLinkUniqueExactSource(t *testing.T) {
    source := strings.Join([]string{
        "# Parte",
        "![FIGURA 1-1](imagens_parte_01/fig_1-1_p44.png)",
        "Parágrafo independente entre imagem e legenda.",
        "",
        "**FIGURA 1-1** Descrição original da figura.",
        "Continuação original da legenda.",
        "",
        "Texto da aula após a legenda.",
    }, "\n")
    page := "![FIGURA 1-1](imagens_parte_01/fig_1-1_p44.png)"
    captions := harrison22eCaptionsForPage(source, page)
    found := captions["FIGURA 1-1"]
    if !strings.Contains(found, "Descrição original") ||
       !strings.Contains(found, "Continuação original") {
        t.Fatalf("unique source caption was not linked: %v", captions)
    }
    if strings.Contains(found, "Texto da aula após") {
        t.Fatalf("linked caption swallowed unrelated prose: %q", found)
    }
    if len(captions) != 1 { t.Fatalf("expected one exact link: %v", captions) }

    // Many real chapters use the figure number and title inside ONE bold span.
    alternate := "![FIGURA 2-1](imagens_parte_01/fig_2-1_p51.png)\n\n" +
        "**FIGURA 2-1 Perda de saúde com o envelhecimento.** Continuação original.\n" +
        "Segunda linha de descrição.\n\n"
    alt := harrison22eCaptionsForPage(alternate,
        "![FIGURA 2-1](imagens_parte_01/fig_2-1_p51.png)")
    if !strings.Contains(alt["FIGURA 2-1"], "Perda de saúde") ||
       !strings.Contains(alt["FIGURA 2-1"], "Segunda linha") {
        t.Fatalf("real-world inline bold figure title was missed: %v", alt)
    }

    // Original files also include a period directly after the number.
    dotted := "![FIGURA 179-1](imagens_parte_05/fig_179-1_p1411.png)\n\n" +
        "**FIGURA 179-1. Título de figura sintético.** Descrição sintética.\n\n"
    dottedMap := harrison22eCaptionsForPage(dotted,
        "![FIGURA 179-1](imagens_parte_05/fig_179-1_p1411.png)")
    if !strings.Contains(dottedMap["FIGURA 179-1"], "Título de figura") {
        t.Fatalf("dotted figure heading was not recognized: %v", dottedMap)
    }

    // A caption for FIGURA 1-10 must never be misidentified as FIGURA 1-1.
    prefixCase := "![FIGURA 1-1](imagens_parte_01/fig_1-1_p44.png)\n\n" +
        "**FIGURA 1-10** Outro identificador.\n\n"
    if got := harrison22eCaptionsForPage(prefixCase, page); len(got) != 0 {
        t.Fatalf("figure label prefix collision: %v", got)
    }

    duplicated := source + "\n**FIGURA 1-1** Rótulo duplicado.\n\n"
    if got := harrison22eCaptionsForPage(duplicated, page); len(got) != 0 {
        t.Fatalf("must refuse ambiguous duplicate captions: %v", got)
    }
    if got := harrison22eCaptionsForPage(source, "![FIGURA 2-1](imagens_parte_01/fig_2-1_p99.png)"); len(got) != 0 {
        t.Fatalf("must not invent captions for unknown image: %v", got)
    }
    if got := harrison22eCaptionsForPage(source, "Text-only page"); len(got) != 0 {
        t.Fatalf("page with no images must have no caption metadata: %v", got)
    }
}

func TestHarrison22ECaptionRejectsUnboundedProse(t *testing.T) {
    source := "![FIGURA 10-1](imagens_parte_04/fig_10-1_p12.png)\n\n" +
        "**FIGURA 10-1** Descrição\n" + strings.Repeat("texto muito longo sem quebra.\n", 30)
    page := "![FIGURA 10-1](imagens_parte_04/fig_10-1_p12.png)"
    if result := harrison22eCaptionsForPage(source, page); len(result) != 0 {
        t.Fatalf("must not consume a long, unbounded paragraph: %v", result)
    }
}
