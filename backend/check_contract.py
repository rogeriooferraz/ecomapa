"""Valida a estrutura OpenAPI e os exemplos do contrato v1."""

from copy import deepcopy
from pathlib import Path

import yaml
from jsonschema import Draft202012Validator, FormatChecker
from openapi_spec_validator import validate

ROOT = Path(__file__).resolve().parent


def load_spec():
    """Carrega o contrato publicado pelo aplicativo."""
    return yaml.safe_load((ROOT / "openapi.yaml").read_text(encoding="utf-8"))


def expand_schema(spec, node):
    """Resolve referências locais de esquemas para validar exemplos."""
    if isinstance(node, dict):
        if "$ref" in node:
            reference = node["$ref"]
            if not reference.startswith("#/"):
                raise ValueError(f"Referência externa não permitida: {reference}")
            target = spec
            for segment in reference[2:].split("/"):
                target = target[segment]
            return expand_schema(spec, deepcopy(target))
        return {key: expand_schema(spec, value) for key, value in node.items()}
    if isinstance(node, list):
        return [expand_schema(spec, value) for value in node]
    return node


def check_contract(spec):
    """Valida o OpenAPI e todos os exemplos JSON embutidos."""
    validate(spec)
    assert spec["info"]["version"] == "1.0.0"
    assert spec["servers"] == [{"url": "https://api.ecomapa.app"}]
    version = spec["components"]["parameters"]["ApiVersion"]
    assert version["name"] == "API-Version"
    assert version["in"] == "header" and version["required"] is False
    assert version["schema"]["default"] == "1"
    assert version["schema"]["enum"] == ["1"]
    contents = [
        response.get("content", {})
        for response in spec["components"]["responses"].values()
    ]
    for path in spec["paths"].values():
        assert path["parameters"] == [{"$ref": "#/components/parameters/ApiVersion"}]
        for method, operation in path.items():
            if method == "parameters":
                continue
            assert "400" in operation["responses"]
            for response in operation["responses"].values():
                if "$ref" in response:
                    response_name = response["$ref"].rsplit("/", 1)[-1]
                    response = spec["components"]["responses"][response_name]
                assert response["headers"]["Vary"] == {
                    "$ref": "#/components/headers/ApiVersionVary"
                }
            contents.append(operation.get("requestBody", {}).get("content", {}))
            contents.extend(
                response.get("content", {})
                for response in operation["responses"].values()
            )
    checked = 0
    for content in contents:
        body = content.get("application/json", {})
        if not body:
            continue
        schema = expand_schema(spec, body["schema"])
        Draft202012Validator.check_schema(schema)
        examples = [body["example"]] if "example" in body else []
        examples += [item["value"] for item in body.get("examples", {}).values()]
        for example in examples:
            Draft202012Validator(schema, format_checker=FormatChecker()).validate(
                example
            )
            checked += 1
    assert checked >= 10, "Os exemplos do contrato estão incompletos"
    return checked


if __name__ == "__main__":
    checked = check_contract(load_spec())
    print(f"Contrato OpenAPI v1.0.0 e {checked} exemplos: OK")
