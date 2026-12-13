"""Verificações públicas essenciais do contrato versionado."""

from copy import deepcopy
from pathlib import Path
import json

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
        "perfil_cadastrante": "proprietario",
        "telefone": "(00) 0000-0000",
        "email": "contato@example.invalid",
        "horario": "Segunda a sexta, 8h às 17h",
        "detalhes_residuos": "Apenas pilhas de teste",
        "tipo": "privado",
        "servicos": ["descarte_gratuito", "pagamento_residuo"],
        "endereco": "Endereço de teste, Diadema",
        "data_abertura": "2020-01-15",
        "categorias": [{"id": "pilhas", "remunerado": True}],
        "cnpj": "11222333000181",
        "razao_social": "Empresa Fictícia de Reciclagem Ltda.",
        "responsavel_negocio": "Responsável Fictício",
        "endereco_juridico": "Endereço legal fictício, Diadema",
        "confirmacao_publicacao": True,
    }
    submitted = validator(spec, "PointSubmission")
    submitted.validate(request)
    submitted.validate({key: value for key, value in request.items() if key != "email"})
    assert not submitted.is_valid({**request, "email": "invalid"})
    assert submitted.is_valid({**request, "cnpj": "12ABC34501DE35"})
    assert not submitted.is_valid({**request, "cnpj": "11.222.333/0001-81"})
    for field, value in {
        "status": "aprovado",
        "id": 9,
        "latitude": -23.68,
        "revisor": "qualquer pessoa",
        "avaliacao": {"media": 5, "total": 1},
        "premium": True,
        "verificado": True,
        "icone": "reciclagem",
        "imagem": "https://example.invalid/point.svg",
        "origem": "admin",
        "funcionario_conta_id": "funcionario-demo-001",
    }.items():
        assert not submitted.is_valid({**request, field: value})
    assert not submitted.is_valid({**request, "tipo": "desconhecido"})
    assert not submitted.is_valid({key: value for key, value in request.items() if key != "tipo"})
    assert not submitted.is_valid({**request, "servicos": ["outro"]})
    assert not submitted.is_valid({**request, "servicos": []})
    assert not submitted.is_valid({**request, "categorias": [{"id": "pilhas", "remunerado": False}]})
    assert not submitted.is_valid({**request, "servicos": ["descarte_gratuito"]})
    submitted.validate({**request, "detalhes_residuos": "x" * 300})
    assert not submitted.is_valid({**request, "detalhes_residuos": "x" * 301})


def test_origem_admin_exige_conta_de_funcionario_e_nao_vaza_no_publico(spec):
    provenance = validator(spec, "InternalPointProvenance")
    admin = {
        "origem_inicial": "visitante",
        "origem": "admin",
        "funcionario_conta_id": "funcionario-demo-001",
        "historico_proveniencia": [
            {"acao": "criacao", "origem": "visitante", "em": "2026-12-12T10:00:00Z"},
            {"acao": "alteracao", "origem": "admin", "funcionario_conta_id": "funcionario-demo-001", "em": "2026-12-12T12:00:00Z"},
        ],
    }
    provenance.validate(admin)
    assert not provenance.is_valid({**admin, "historico_proveniencia": [
        {**admin["historico_proveniencia"][0], "acao": "alteracao"},
        admin["historico_proveniencia"][1],
    ]})
    assert not provenance.is_valid({key: value for key, value in admin.items() if key != "funcionario_conta_id"})
    assert not provenance.is_valid({**admin, "historico_proveniencia": [{"acao": "alteracao", "origem": "admin", "em": "2026-12-12T12:00:00Z"}]})
    assert not provenance.is_valid({**admin, "origem": "visitante"})
    public = validator(spec, "PublicPoint")
    example = spec["paths"]["/pontos/{id}"]["get"]["responses"]["200"]["content"]["application/json"]["examples"]["completo"]["value"]
    public.validate({key: value for key, value in example.items() if key != "email"})
    assert not public.is_valid({**example, "email": "invalid"})
    assert not public.is_valid({**example, "origem": "admin"})
    assert not public.is_valid({**example, "funcionario_conta_id": "funcionario-demo-001"})


def test_cadastro_exige_documentos_privados_e_foto_opcional(spec):
    body = spec["paths"]["/pontos"]["post"]["requestBody"]["content"]
    assert set(body) == {"multipart/form-data"}
    upload = body["multipart/form-data"]
    assert upload["schema"]["properties"]["dados"] == {
        "$ref": "#/components/schemas/PointSubmission"
    }
    assert upload["schema"]["required"] == ["dados"]
    assert upload["schema"]["then"]["required"] == ["comprovante_cnpj", "identidade_responsavel"]
    assert "comprovante_cnpj" in upload["schema"]["properties"]
    assert "identidade_responsavel" in upload["schema"]["properties"]
    assert "foto" in upload["schema"]["properties"]
    for part in ("comprovante_cnpj", "identidade_responsavel", "foto"):
        assert upload["schema"]["properties"][part]["type"] == "string"
        assert upload["schema"]["properties"][part]["format"] == "binary"
    assert "4.000.000 bytes" in spec["paths"]["/pontos"]["post"]["description"]
    for part in ("comprovante_cnpj", "identidade_responsavel", "foto"):
        assert "1.000.000 bytes" in upload["schema"]["properties"][part]["description"]
    assert upload["encoding"]["dados"]["contentType"] == "application/json"
    assert set(upload["encoding"]["comprovante_cnpj"]["contentType"].split(", ")) == {
        "application/pdf", "image/jpeg", "image/png"
    }
    assert upload["encoding"]["identidade_responsavel"]["contentType"] == "application/pdf"
    assert set(upload["encoding"]["foto"]["contentType"].split(", ")) == {
        "image/jpeg", "image/png", "image/webp"
    }
    assert "comprovante_cnpj" in spec["components"]["schemas"]["ApiError"]["properties"]["erro"]["properties"]["campos"]["propertyNames"]["enum"]


def test_visitante_pode_sugerir_ponto_sem_documentos_legais(spec):
    submitted = validator(spec, "PointSubmission")
    visitor = {
        "perfil_cadastrante": "visitante",
        "nome": "EcoPonto Fictício",
        "tipo": "privado",
        "servicos": ["descarte_gratuito"],
        "endereco": "Rua Exemplo, Diadema",
        "data_abertura": "2024-02-01",
        "categorias": [{"id": "pilhas", "remunerado": False}],
        "telefone": "(00) 0000-0000",
        "email": "contato@example.invalid",
        "horario": "Segunda a sexta",
        "detalhes_residuos": "Recebe pilhas",
        "google_maps_url": "https://maps.google.com/?q=exemplo",
        "imagem_url": "https://example.invalid/foto.jpg",
        "confirmacao_publicacao": True,
    }
    submitted.validate(visitor)
    submitted.validate({key: value for key, value in visitor.items() if key != "data_abertura"})
    submitted.validate({key: value for key, value in visitor.items() if key != "email"})
    assert not submitted.is_valid({key: value for key, value in visitor.items() if key != "horario"})
    assert not submitted.is_valid({**visitor, "imagem_url": "http://example.invalid/foto.jpg"})
    owner = {**visitor, "perfil_cadastrante": "proprietario"}
    assert not submitted.is_valid(owner)
    body = spec["paths"]["/pontos"]["post"]["requestBody"]["content"]["multipart/form-data"]["schema"]
    assert body["required"] == ["dados"]
    assert body["then"]["required"] == ["comprovante_cnpj", "identidade_responsavel"]


def test_envio_exige_confirmacao_e_rejeita_entrada_insegura(spec):
    request = {
        "nome": "Coletor Fictício",
        "perfil_cadastrante": "proprietario",
        "telefone": "(00) 0000-0000",
        "email": "contato@example.invalid",
        "horario": "Segunda a sexta, 8h às 17h",
        "detalhes_residuos": "Apenas pilhas de teste",
        "tipo": "privado",
        "servicos": ["descarte_gratuito"],
        "endereco": "Endereço de teste, Diadema",
        "data_abertura": "2020-01-15",
        "categorias": [{"id": "pilhas", "remunerado": False}],
        "cnpj": "11222333000181",
        "razao_social": "Empresa Fictícia de Reciclagem Ltda.",
        "responsavel_negocio": "Responsável Fictício",
        "endereco_juridico": "Endereço legal fictício, Diadema",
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
    assert not submitted.is_valid({**request, "cnpj": "123"})
    assert not submitted.is_valid({key: value for key, value in request.items() if key != "razao_social"})
    assert not submitted.is_valid({**request, "razao_social": "A"})
    assert not submitted.is_valid({**request, "responsavel_negocio": "A"})
    assert not submitted.is_valid({**request, "endereco_juridico": "Rua"})
    assert not submitted.is_valid({key: value for key, value in request.items() if key != "data_abertura"})
    assert not submitted.is_valid({**request, "data_abertura": "2026-02-30"})


def test_recibo_nao_divulga_identificador_privado(spec):
    receipt = validator(spec, "SubmissionReceipt")
    receipt.validate({"status": "pendente"})
    assert not receipt.is_valid({"id": 104, "status": "pendente"})


def test_paginacao_limita_tamanho_sem_limitar_acesso_a_paginas(spec):
    parameters = spec["paths"]["/pontos"]["get"]["parameters"]
    type_parameter = next(item for item in parameters if item["name"] == "tipo")
    assert type_parameter["schema"]["items"]["enum"] == ["publico", "privado"]
    assert type_parameter["explode"] is True
    category_parameter = next(item for item in parameters if item["name"] == "categoria")
    assert category_parameter["schema"]["items"] == {"$ref": "#/components/schemas/CategorySlug"}
    assert category_parameter["explode"] is True
    service_parameter = next(item for item in parameters if item["name"] == "servico")
    assert service_parameter["explode"] is True
    assert spec["components"]["schemas"]["ServiceSlug"]["enum"] == [
        "descarte_gratuito", "pagamento_residuo", "coleta_agendada"
    ]
    page_parameter = next(item for item in parameters if item["name"] == "pagina")
    assert page_parameter["schema"]["minimum"] == 1
    assert "maximum" not in page_parameter["schema"]
    size_parameter = next(item for item in parameters if item["name"] == "tamanho")
    assert size_parameter["schema"]["maximum"] == 50
    review_parameters = spec["paths"]["/pontos/{id}/avaliacoes"]["get"]["parameters"]
    review_page = next(item for item in review_parameters if item["name"] == "pagina")
    assert "maximum" not in review_page["schema"]
    sort_parameter = next(item for item in parameters if item["name"] == "ordenar_por")
    assert {"distancia", "nome", "avaliacao", "avaliacoes", "tempo_atuacao"} <= set(sort_parameter["schema"]["enum"])


def test_ponto_publico_exige_coordenadas_em_par(spec):
    point = deepcopy(
        spec["paths"]["/pontos/{id}"]["get"]["responses"]["200"]["content"][
            "application/json"
        ]["examples"]["completo"]["value"]
    )
    published = validator(spec, "PublicPoint")
    published.validate(point)
    published.validate({key: value for key, value in point.items() if key != "data_abertura"})
    assert not published.is_valid({**point, "longitude": None})
    assert not published.is_valid({**point, "status": "pendente"})
    assert not published.is_valid({**point, "id": 9007199254740992})
    assert not published.is_valid({**point, "icone": "javascript"})
    assert not published.is_valid({**point, "imagem": "http://example.invalid/a.svg"})
    assert not published.is_valid({**point, "premium": True, "negocio_verificado": False})
    published.validate({**point, "google_maps_url": "https://www.google.com/maps/search/?api=1&query=Diadema"})
    published.validate({**point, "google_maps_url": None})
    assert not published.is_valid({**point, "google_maps_url": "http://www.google.com/maps/search/?api=1"})
    assert not published.is_valid({**point, "email": None})


def test_filtros_de_parceria_e_negocio_verificado(spec):
    parameters = spec["paths"]["/pontos"]["get"]["parameters"]
    by_name = {item["name"]: item for item in parameters}
    assert by_name["busca"]["in"] == "query"
    assert by_name["busca"]["schema"] == {"type": "string", "maxLength": 120}
    assert "materiais" in by_name["busca"]["description"]
    assert by_name["melhor_parceiro"]["schema"]["type"] == "boolean"
    assert by_name["negocio_verificado"]["schema"]["type"] == "boolean"


def test_remuneracao_pertence_a_categoria(spec):
    submitted = validator(spec, "PointSubmission")
    request = {
        "nome": "Coletor Fictício",
        "perfil_cadastrante": "proprietario",
        "telefone": "(00) 0000-0000",
        "email": "contato@example.invalid",
        "horario": "Segunda a sexta, 8h às 17h",
        "detalhes_residuos": "Apenas pilhas de teste",
        "tipo": "privado",
        "servicos": ["pagamento_residuo"],
        "endereco": "Endereço de teste, Diadema",
        "data_abertura": "2020-01-15",
        "categorias": [
            {"id": "pilhas", "remunerado": False},
            {"id": "eletronicos", "remunerado": True},
        ],
        "cnpj": "11222333000181",
        "razao_social": "Empresa Fictícia de Reciclagem Ltda.",
        "responsavel_negocio": "Responsável Fictício",
        "endereco_juridico": "Endereço legal fictício, Diadema",
        "confirmacao_publicacao": True,
    }
    submitted.validate(request)
    assert not submitted.is_valid({**request, "remunerado": True})
    assert not submitted.is_valid({**request, "categorias": [{"id": "pilhas"}]})
    assert not submitted.is_valid({**request, "categorias": [{"id": "pilhas", "remunerado": "sim"}]})
    assert not submitted.is_valid({**request, "categorias": [
        {"id": "pilhas", "remunerado": False},
        {"id": "pilhas", "remunerado": True},
    ]})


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


def test_dados_ficticios_json_seguem_paginas_publicas_sem_dados_do_negocio(spec):
    data = Path(__file__).resolve().parents[2] / "frontend" / "web" / "data"
    point_page = json.loads((data / "pontos-demo.json").read_text(encoding="utf-8"))
    validator(spec, "PointPage").validate(point_page)
    assert point_page["total"] == len(point_page["itens"])
    for point in point_page["itens"]:
        assert not {"cnpj", "comprovante_cnpj", "razao_social", "responsavel_negocio", "endereco_juridico", "identidade_responsavel"} & set(point)
        review_page = json.loads((data / "avaliacoes" / f"{point['id']}.json").read_text(encoding="utf-8"))
        validator(spec, "ReviewPage").validate(review_page)
        assert review_page["total"] == len(review_page["itens"])
        assert point["avaliacao"]["total"] == review_page["total"]


def test_exemplos_de_servico_pago_correspondem_as_categorias(spec):
    responses = spec["paths"]["/pontos"]["get"]["responses"]["200"]["content"]["application/json"]["example"]["itens"]
    detail_examples = spec["paths"]["/pontos/{id}"]["get"]["responses"]["200"]["content"]["application/json"]["examples"]
    for point in [*responses, *(example["value"] for example in detail_examples.values())]:
        has_paid_category = any(category["remunerado"] for category in point["categorias"])
        assert ("pagamento_residuo" in point["servicos"]) == has_paid_category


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


def test_filtro_de_avaliacoes_por_nota_e_opcional(spec):
    route = spec["paths"]["/pontos/{id}/avaliacoes"]["get"]
    by_name = {parameter["name"]: parameter for parameter in route["parameters"]}
    assert by_name["nota"]["schema"] == {"type": "integer", "minimum": 1, "maximum": 5}
    assert by_name["nota"].get("required", False) is False
    assert "antes da paginação" in route["description"]


def test_edicao_de_avaliacao_exige_autenticacao_e_nao_aceita_status(spec):
    route = spec["paths"]["/pontos/{id}/minha-avaliacao"]
    assert route["get"]["security"] == [{"UserAccessToken": []}]
    assert route["patch"]["security"] == [{"UserAccessToken": []}]
    update = validator(spec, "ReviewUpdate")
    update.validate({"nota": 4})
    update.validate({"comentario": None})
    update.validate({"nota": 5, "comentario": "Texto fictício."})
    assert not update.is_valid({})
    assert not update.is_valid({"nota": 5, "status": "aprovado"})
    assert not update.is_valid({"comentario": "   "})
