#!/usr/bin/env python3
"""Prepare a web-only build using the confirmed production build configuration."""
import argparse
import copy
import json
import os
import re
from pathlib import Path


def prepare(original):
    if original.get("id") != "b672f2a0-96f5-4fc9-828c-b7dec323bcdc" or original.get("status") != "SUCCESS":
        raise ValueError("O arquivo não corresponde ao build ativo confirmado.")
    steps = {step.get("id"): step for step in original.get("steps", [])}
    required = ("check-firebase-config", "verify-firebase-key-live", "build-web")
    if any(name not in steps for name in required):
        raise ValueError("O build original não contém os passos esperados de validação/web.")
    substitutions = {k: v for k, v in original.get("substitutions", {}).items() if k.startswith("_")}
    args = steps["build-web"].get("args", [])
    if not args or args[0] != "build":
        raise ValueError("Comando Docker original inesperado.")
    public = {}
    for index, arg in enumerate(args[:-1]):
        if arg == "--build-arg":
            key, value = args[index + 1].split("=", 1)
            value = re.sub(r"\$\{(_[A-Z0-9_]+)\}|\$(_[A-Z0-9_]+)",
                           lambda m: substitutions.get(m.group(1) or m.group(2), m.group(0)), value)
            public[key] = value
    names = ("NEXT_PUBLIC_API_BASE_URL", "NEXT_PUBLIC_FIREBASE_API_KEY",
             "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN", "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
             "NEXT_PUBLIC_FIREBASE_APP_ID")
    if any(not public.get(name) or "$" in public[name] for name in names):
        raise ValueError("Configuração Firebase/API ausente ou não resolvida no build original.")
    if not public["NEXT_PUBLIC_FIREBASE_API_KEY"].startswith("AIza") or not re.fullmatch(
            r"1:[0-9]+:web:[A-Za-z0-9]+", public["NEXT_PUBLIC_FIREBASE_APP_ID"]):
        raise ValueError("Formato inesperado na configuração original do Firebase.")
    substitutions.update({
        "_API_BASE_URL": public["NEXT_PUBLIC_API_BASE_URL"],
        "_FIREBASE_API_KEY": public["NEXT_PUBLIC_FIREBASE_API_KEY"],
        "_FIREBASE_AUTH_DOMAIN": public["NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN"],
        "_FIREBASE_PROJECT_ID": public["NEXT_PUBLIC_FIREBASE_PROJECT_ID"],
        "_FIREBASE_APP_ID": public["NEXT_PUBLIC_FIREBASE_APP_ID"],
    })

    def step(name, wait_for):
        source = steps[name]
        allowed = ("id", "name", "entrypoint", "args", "env", "dir", "timeout")
        result = {key: copy.deepcopy(source[key]) for key in allowed if key in source}
        result["waitFor"] = wait_for
        return result

    image = "us-central1-docker.pkg.dev/$PROJECT_ID/aprova/web:$BUILD_ID"
    build = step("build-web", ["test-carousel"])
    # Keep the original build arguments but remove both old image tags.
    remaining = []
    index = 1
    while index < len(args):
        if args[index] in ("-t", "--tag"):
            index += 2
            continue
        remaining.append(args[index])
        index += 1
    build["args"] = ["build", "-t", image, "--label",
                     "aprova.patch.commit=2faaa02c80e50675fc096feefa2525f39f22d27b"] + remaining
    tests = {
        "id": "test-carousel", "name": "node:22-bookworm-slim", "entrypoint": "bash",
        "waitFor": ["verify-firebase-key-live"],
        "args": ["-lc", "cd apps/web && npm ci && npm ci --prefix tests/carousel && "
                 "npm test --prefix tests/carousel && npx next typegen && npx tsc --noEmit && "
                 "npx eslint src/components/question-carousel.tsx src/components/lesson-question-carousel.tsx "
                 "'src/app/courses/[courseId]/page.tsx' 'src/app/materias/[subjectId]/page.tsx' "
                 "tests/carousel/persistence.test.mjs"],
    }
    config = {
        "steps": [step("check-firebase-config", ["-"]),
                  step("verify-firebase-key-live", ["check-firebase-config"]), tests, build,
                  {"id": "push-web", "name": "gcr.io/cloud-builders/docker",
                   "args": ["push", image], "waitFor": ["build-web"]}],
        "substitutions": substitutions, "images": [image],
        "timeout": original.get("timeout", "1200s"),
        "options": {"substitutionOption": "ALLOW_LOOSE"},
    }
    for key in ("logging", "machineType"):
        if key in original.get("options", {}):
            config["options"][key] = original["options"][key]
    if original.get("serviceAccount"):
        config["serviceAccount"] = original["serviceAccount"]
    return config


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--original", required=True, type=Path)
    parser.add_argument("--output", required=True, type=Path)
    args = parser.parse_args()
    config = prepare(json.loads(args.original.read_text()))
    args.output.write_text(json.dumps(config, indent=2) + "\n")
    os.chmod(args.output, 0o600)
    print("Configuração preparada: validar Firebase, testar, construir e enviar somente a imagem web.")
    print("Valores reais de Firebase/API herdados; nenhuma chave foi exibida.")
    print("Sem deploy, migration, content-import ou alteração de tráfego.")
