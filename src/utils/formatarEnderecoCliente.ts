import type { EnderecoCliente } from "../types/EnderecoCliente";

export function formatarEnderecoCliente(endereco: EnderecoCliente) {
  const cep = endereco.cep.replace(/^(\d{5})(\d{3})$/, "$1-$2");
  return [
    `${endereco.rua}, ${endereco.numero}`,
    endereco.complemento,
    endereco.bairro,
    `${endereco.cidade} - ${endereco.uf}`,
    `CEP ${cep}`,
  ].filter(Boolean).join(", ");
}
