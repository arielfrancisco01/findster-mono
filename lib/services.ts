const DELAY = 700;

const wait = (ms = DELAY) => new Promise((r) => setTimeout(r, ms));

export const ocrService = {
  async processImage(fileName: string): Promise<{
    type: string;
    fields: { key: string; label: string; value: string; confidence: number }[];
  }> {
    await wait(1800);
    const lower = fileName.toLowerCase();
    if (lower.includes("passaporte") || lower.includes("passport")) {
      return {
        type: "passaporte",
        fields: [
          {
            key: "nome",
            label: "Nome",
            value: "J—— M—— Kiala",
            confidence: 0.91,
          },
          {
            key: "numero",
            label: "Número",
            value: "N•••••••",
            confidence: 0.96,
          },
          {
            key: "nacionalidade",
            label: "Nacionalidade",
            value: "Angolana",
            confidence: 0.89,
          },
          {
            key: "validade",
            label: "Validade",
            value: "2031-02-14",
            confidence: 0.84,
          },
        ],
      };
    }
    if (
      lower.includes("carta") ||
      lower.includes("conducao") ||
      lower.includes("licenca")
    ) {
      return {
        type: "carta_conducao",
        fields: [
          {
            key: "nome",
            label: "Nome",
            value: "C—— A—— Muanza",
            confidence: 0.78,
          },
          {
            key: "categoria",
            label: "Categoria",
            value: "B",
            confidence: 0.99,
          },
          {
            key: "emissao",
            label: "Emissão",
            value: "2021-06-30",
            confidence: 0.7,
          },
        ],
      };
    }
    return {
      type: "bilhete_identidade",
      fields: [
        {
          key: "nome",
          label: "Nome",
          value: "M—— J—— Nzola",
          confidence: 0.88,
        },
        {
          key: "numero",
          label: "Número",
          value: "•••••••••",
          confidence: 0.94,
        },
        {
          key: "filiação",
          label: "Filiação",
          value: "J. Nzola / R. Miguel",
          confidence: 0.64,
        },
        {
          key: "nascimento",
          label: "Data de nascimento",
          value: "1990-08-22",
          confidence: 0.81,
        },
      ],
    };
  },
};
