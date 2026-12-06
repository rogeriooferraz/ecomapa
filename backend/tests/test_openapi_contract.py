"""Verificações públicas essenciais do contrato versionado."""

from copy import deepcopy

import pytest
from jsonschema import Draft202012Validator, FormatChecker

from backend.check_contract import check_contract, expand_schema, load_spec


@pytest.fixture(scope="module")
def spec():
    return load_spec()


def validator(spec, name):
    schema = expand_schema(spec, spec["components"]["schemas"][name])
    return Draft202012Validator(schema, format_checker=FormatChecker())


def test_contrato_openapi_e_exemplos(spec):
    assert check_contract(spec) >= 10


def test_envio_rejeita_campos_controlados_pelo_servidor(spec):
    request = {
        "nome": "Coletor Fictício",
        "endereco": "Endereço de teste, Diadema",
        "categorias": ["pilhas"],
        "confirmacao_publicacao": True,
    }
    submitted = validator(spec, "PointSubmission")
    submitted.validate(request)
    for field, value in {
        "status": "aprovado",
        "id": 9,
        "latitude": -23.68,
        "revisor": "qualquer pessoa",
        "avaliacao": {"media": 5, "total": 1},
    }.items():
        assert not submitted.is_valid({**request, field: value})


def test_envio_exige_confirmacao_e_rejeita_entrada_insegura(spec):
    request = {
        "nome": "Coletor Fictício",
        "endereco": "Endereço de teste, Diadema",
        "categorias": ["pilhas"],
        "confirmacao_publicacao": True,
    }
    submitted = validator(spec, "PointSubmission")
    submitted.validate(request)
    without_confirmation = {
        key: value for key, value in request.items() if key != "confirmacao_publicacao"
    }
    assert not submitted.is_valid(without_confirmation)
    assert not submitted.is_valid({**request, "confirmacao_publicacao": False})
    assert not submitted.is_valid({**request, "nome": "Coletor\nFictício"})
    assert not submitted.is_valid({**request, "nome": "Coletor Fictício\n"})
    assert not submitted.is_valid({**request, "site": "https://user:secret@example.invalid"})
    assert not submitted.is_valid({**request, "site": "https://example.invalid/\u0085"})


def test_recibo_nao_divulga_identificador_privado(spec):
    receipt = validator(spec, "SubmissionReceipt")
    receipt.validate({"status": "pendente"})
    assert not receipt.is_valid({"id": 104, "status": "pendente"})


def test_paginacao_tem_limite_superior(spec):
    parameters = spec["paths"]["/pontos"]["get"]["parameters"]
    page_parameter = next(item for item in parameters if item["name"] == "pagina")
    assert page_parameter["schema"]["maximum"] == 100


def test_ponto_publico_exige_coordenadas_em_par(spec):
    point = deepcopy(
        spec["paths"]["/pontos/{id}"]["get"]["responses"]["200"]["content"][
            "application/json"
        ]["examples"]["completo"]["value"]
    )
    published = validator(spec, "PublicPoint")
    published.validate(point)
    assert not published.is_valid({**point, "longitude": None})
    assert not published.is_valid({**point, "status": "pendente"})
    assert not published.is_valid({**point, "id": 9007199254740992})


def test_avaliacao_publica_valida_media_e_total(spec):
    point = deepcopy(
        spec["paths"]["/pontos/{id}"]["get"]["responses"]["200"]["content"][
            "application/json"
        ]["examples"]["completo"]["value"]
    )
    published = validator(spec, "PublicPoint")
    published.validate(point)
    published.validate({**point, "avaliacao": {"media": None, "total": 0}})
    without_summary = {key: value for key, value in point.items() if key != "avaliacao"}
    published.validate(without_summary)
    for summary in (
        {"media": 0.9, "total": 1},
        {"media": 5.1, "total": 1},
        {"media": 4.5, "total": 0},
        {"media": None, "total": 1},
        {"media": 4.5, "total": -1},
        {"media": 4.5, "total": 1.5},
        {"media": 4.5, "total": 1, "estrelas": "★★★★★"},
    ):
        assert not published.is_valid({**point, "avaliacao": summary})


def test_pagina_publica_exige_site_https(spec):
    page = deepcopy(
        spec["paths"]["/pontos"]["get"]["responses"]["200"]["content"][
            "application/json"
        ]["example"]
    )
    published_page = validator(spec, "PointPage")
    published_page.validate(page)
    page["itens"][0]["site"] = "http://example.invalid"
    assert not published_page.is_valid(page)
    page["itens"][0]["site"] = "https://user:secret@example.invalid"
    assert not published_page.is_valid(page)


def test_avaliacao_de_usuario_exige_conta_e_nao_aceita_controle_do_cliente(spec):
    route = spec["paths"]["/pontos/{id}/avaliacoes"]
    assert "security" not in route["get"]
    assert route["post"]["security"] == [{"UserAccessToken": []}]
    assert {"401", "403", "409"} <= set(route["post"]["responses"])

    submitted = validator(spec, "ReviewSubmission")
    submitted.validate({"nota": 5})
    submitted.validate({"nota": 4, "comentario": "Atendimento adequado."})
    for body in (
        {"nota": 0},
        {"nota": 6},
        {"nota": 4.5},
        {"nota": 5, "comentario": "Texto\nindevido"},
        {"nota": 5, "comentario": "   "},
        {"nota": 5, "status": "aprovado"},
        {"nota": 5, "autor_id": 12},
        {"nota": 5, "avaliacao": {"media": 5, "total": 1}},
    ):
        assert not submitted.is_valid(body)


def test_avaliacoes_publicas_nao_expoem_conta(spec):
    review = spec["paths"]["/pontos/{id}/avaliacoes"]["get"]["responses"][
        "200"
    ]["content"]["application/json"]["example"]["itens"][0]
    published = validator(spec, "PublicReview")
    published.validate(review)
    assert not published.is_valid({**review, "autor_id": 12})
    assert not published.is_valid({**review, "status": "pendente"})
    assert not published.is_valid({**review, "comentario": "   "})
