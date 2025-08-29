let navbarItem=document.querySelectorAll('.item')
for (let i = 0; i< navbarItem.length; i++){
    navbarItem[i].addEventListener('click', function (){
        for(let i = 0; i< navbarItem.length; i++){
            navbarItem[i].classList.remove('active')
        }
        this.classList.add('active')
    })
}

// var typed = new Typed(".multiple-text", {
//     strings: ['Zifeng Wang','[ˌtsiːˈfʌŋ wæŋ]','UW CS Undergraduate', 'Full-Stuck Developer'],
//     typeSpeed: 100,
//     backSpeed: 100,
//     backDelay: 1000,
//     loop: true
// })
let typedInstance = null;

// ============================
// 加载 Typed.js 文本
// ============================
async function reloadTyped() {
  try {
    const res = await fetch("/api/typed");
    const data = await res.json();
    const strings = data.map(item => item.text);

    // 如果之前有 Typed 实例，先销毁并清空 DOM
    if (typedInstance) {
      typedInstance.destroy();
      document.querySelector(".multiple-text").innerHTML = "";
    }

    // 新建 Typed 实例
    typedInstance = new Typed(".multiple-text", {
      strings: strings.length ? strings : ["Hello World!"],
      typeSpeed: 100,
      backSpeed: 100,
      backDelay: 1000,
      loop: true
    });

    // 更新 Modal 里的 tag 列表
    renderTagList(data);

  } catch (err) {
    console.error("❌ Failed to load typed strings:", err);
  }
}

// ============================
// 渲染 tag 列表到 Modal
// ============================
function renderTagList(tags) {
  const tagList = document.getElementById("tagList");
  tagList.innerHTML = ""; // 清空旧内容

  tags.forEach(tag => {
    const span = document.createElement("span");
    span.textContent = tag.text;
    span.classList.add("tag-item");

    // 删除按钮 ×
    const delBtn = document.createElement("button");
    delBtn.textContent = "×";
    delBtn.classList.add("delete-tag-btn");

    delBtn.addEventListener("click", async () => {
      await fetch(`/api/typed/${tag.id}`, { method: "DELETE" });
      reloadTyped();
    });

    span.appendChild(delBtn);
    tagList.appendChild(span);
  });
}
// ============================
// Modal 控制
// ============================
document.getElementById("addTagBtn").addEventListener("click", async () => {
  const input = document.getElementById("newTagInput");
  const text = input.value.trim();
  if (text) {
    await fetch("/api/typed", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text })
    });
    input.value = "";
    reloadTyped();
  }
});

document.getElementById("closeModal").addEventListener("click", () => {
  document.getElementById("tagModal").style.display = "none";
});

// ============================
// 显示/隐藏“Edit Tag”按钮
// ============================
document.addEventListener("mouseup", function(e) {
  const selection = window.getSelection().toString();
  const multipleTextEl = document.querySelector(".multiple-text");

  if (selection && multipleTextEl.contains(window.getSelection().anchorNode)) {
    showEditButton(e.pageX, e.pageY);
  } else {
    hideEditButton();
  }
});

function showEditButton(x, y) {
  const btn = document.getElementById("editTagBtn");
  btn.style.top = `${y + 10}px`;
  btn.style.left = `${x + 10}px`;
  btn.style.display = "block";
}

function hideEditButton() {
  document.getElementById("editTagBtn").style.display = "none";
}

// 点击“Edit Tags”按钮 → 打开 Modal
document.getElementById("editTagBtn").addEventListener("click", () => {
  document.getElementById("tagModal").style.display = "block";
  hideEditButton();
});

// ============================
// 页面加载时初始化
// ============================
document.addEventListener("DOMContentLoaded", reloadTyped);