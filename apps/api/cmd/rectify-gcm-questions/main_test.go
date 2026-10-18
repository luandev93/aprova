package main

import "testing"

func TestNormalizeText(t *testing.T) {
	got:=normalizeText("  Texto\n  COM   espaços  ")
	if got!="texto com espaços"{t.Fatalf("got %q",got)}
}

func TestEditorialFingerprintIgnoresOptionOrder(t *testing.T) {
	a:=[]option{{Body:"A",IsCorrect:true},{Body:"B",IsCorrect:false},{Body:"C",IsCorrect:false},{Body:"D",IsCorrect:false},{Body:"E",IsCorrect:false}}
	b:=[]option{{Body:"E",IsCorrect:false},{Body:"C",IsCorrect:false},{Body:"A",IsCorrect:true},{Body:"D",IsCorrect:false},{Body:"B",IsCorrect:false}}
	if editorialFingerprint("Explicação",a)!=editorialFingerprint("  explicação ",b){t.Fatal("fingerprint should ignore option order and whitespace/case")}
}

func TestEditorialFingerprintDistinguishesCorrectOption(t *testing.T) {
	a:=[]option{{Body:"A",IsCorrect:true},{Body:"B",IsCorrect:false}}
	b:=[]option{{Body:"A",IsCorrect:false},{Body:"B",IsCorrect:true}}
	if editorialFingerprint("Explicação",a)==editorialFingerprint("Explicação",b){t.Fatal("fingerprint must include the correct-answer marker")}
}
