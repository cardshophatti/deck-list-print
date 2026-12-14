
const imageInput = document.getElementById("image-input");
const imageCount = document.getElementById("image-count");
const preview = document.getElementById("preview");
const clearButton = document.getElementById("clear-button");
const printButton = document.getElementById("print-button");

const IMAGES_PER_PAGE = 8;

let images = [];

// ================================
// 画像の読み込み
// ================================

imageInput.addEventListener("change", async (event) => {

  const files = Array.from(event.target.files);

  imageInput.disabled = true;
  printButton.disabled = true;

  try {

    for (const file of files) {

      const url = URL.createObjectURL(file);

      try {

        const img = new Image();
        img.src = url;

        await img.decode();

        images.push({
          name: file.name,
          url: url
        });

      } catch {

        URL.revokeObjectURL(url);

        alert(
          file.name + " を読み込めませんでした。"
        );

      }

    }

  } finally {

    imageInput.value = "";
    imageInput.disabled = false;

    renderPreview();

  }

});

// ================================
// プレビュー表示
// ================================

function renderPreview() {

  preview.innerHTML = "";

  const pageCount = Math.ceil(
    images.length / IMAGES_PER_PAGE
  );

  imageCount.textContent =
    `選択中：${images.length}枚（A4 ${pageCount}ページ）`;

  printButton.disabled = images.length === 0;

  if (images.length === 0) {

    const message = document.createElement("p");

    message.textContent = "画像を選択してください";
    message.style.textAlign = "center";
    message.style.color = "#888";

    preview.appendChild(message);

    return;

  }

  for (
    let i = 0;
    i < images.length;
    i += IMAGES_PER_PAGE
  ) {

    const page = document.createElement("div");

    page.className = "print-page";

    const pageImages = images.slice(
      i,
      i + IMAGES_PER_PAGE
    );

    pageImages.forEach((image, index) => {

      const item = document.createElement("div");

      item.className = "deck-item";

      const img = document.createElement("img");

      img.src = image.url;
      img.alt = image.name;

      const removeButton =
        document.createElement("button");

      removeButton.className = "remove-button";
      removeButton.textContent = "×";

      removeButton.addEventListener("click", () => {

        removeImage(i + index);

      });

const note = document.createElement("div");

note.className = "deck-note";
note.textContent = "※バージョンが異なる場合あり";

item.appendChild(img);
item.appendChild(note);
item.appendChild(removeButton);

      page.appendChild(item);

    });

    preview.appendChild(page);

  }

}

// ================================
// 個別削除
// ================================

function removeImage(index) {

  URL.revokeObjectURL(images[index].url);

  images.splice(index, 1);

  renderPreview();

}

// ================================
// すべて削除
// ================================

clearButton.addEventListener("click", () => {

  if (images.length === 0) return;

  if (!confirm("すべての画像を削除しますか？")) {
    return;
  }

  images.forEach(image => {

    URL.revokeObjectURL(image.url);

  });

  images = [];

  renderPreview();

});

// ================================
// 印刷
// ================================

printButton.addEventListener("click", async () => {

  if (images.length === 0) {

    alert("画像を選択してください。");

    return;

  }

  try {

    await Promise.all(
      Array.from(preview.querySelectorAll("img"))
        .map(img => img.decode())
    );

    window.print();

  } catch {

    alert("画像の読み込みに失敗しました。");

  }

});

// 初期表示
renderPreview();
