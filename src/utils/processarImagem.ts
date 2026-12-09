interface Area {
    x: number;
    y: number;
    width: number;
    height: number;
}

// CARREGAR IMAGEM
function carregarImagem(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const imagem = new Image();

    imagem.onload = () => resolve(imagem);

    imagem.onerror = () => reject(new Error("Não foi possível carregar a imagem."));

    imagem.src = src;
  });
}

// CONVERTER CANVAS EM WEBP
function gerarWebp(canvas: HTMLCanvasElement, qualidade: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob && blob.type === "image/webp") {
          resolve(blob);
        } else {
          reject(new Error("Falha na conversão para WEBP."));
        }
      },
      "image/webp",
      qualidade,
    );
  });
}

// CONVERTER BLOB EM BASE64
function converterBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const leitor = new FileReader();

    leitor.onload = () => resolve(String(leitor.result));

    leitor.onerror = reject;

    leitor.readAsDataURL(blob);
  });
}

// RECORTAR, REDIMENSIONAR E COMPRIMIR
export async function processarImagem(src: string, recorte: Area | null, largura: number, altura: number, limiteKB = 250): Promise<string> {
  const imagem = await carregarImagem(src);

  const area = recorte ?? {
    x: 0,
    y: 0,
    width: imagem.naturalWidth,
    height: imagem.naturalHeight,
  };

  const canvas = document.createElement("canvas");

  const contexto = canvas.getContext("2d");

  if (!contexto) {
    throw new Error("Canvas indisponível.");
  }

  const limiteBytes = limiteKB * 1024;

  let escala = 1;

  // REDUZIR QUALIDADE E DIMENSÕES SE NECESSÁRIO
  for (let tentativa = 0; tentativa < 8; tentativa++) {
    canvas.width = Math.max(1, Math.round(largura * escala));

    canvas.height = Math.max(1, Math.round(altura * escala));

    contexto.imageSmoothingEnabled = true;
    contexto.imageSmoothingQuality = "high";

    contexto.drawImage(imagem, area.x, area.y, area.width, area.height, 0, 0, canvas.width, canvas.height);

    for (let qualidade = 0.92; qualidade >= 0.42; qualidade -= 0.1) {
      const blob = await gerarWebp(canvas, qualidade);

      if (blob.size <= limiteBytes) {
        return converterBase64(blob);
      }
    }

    escala *= 0.85;
  }

  throw new Error("Não foi possível atingir o limite de tamanho.");
}
