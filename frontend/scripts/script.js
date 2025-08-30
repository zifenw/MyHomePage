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

    // delBtn.addEventListener("click", async () => {
    //   await fetch(`/api/typed/${tag.id}`, { method: "DELETE" });
    //   reloadTyped();
    // });

    delBtn.addEventListener("click", async () => {
    const password = document.getElementById("adminPassword").value.trim();
    if (!password) return alert("❌ 请输入管理员密码");

    const res = await fetch(`/api/typed/${tag.id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password })
    });

    const data = await res.json();
    if (res.ok) {
        reloadTyped(); // ✅ 删除成功后刷新
    } else {
        alert("❌ " + data.error);
    }
    });

    span.appendChild(delBtn);
    tagList.appendChild(span);
  });
}
// ============================
// Modal 控制
// ============================
document.getElementById("addTagBtn").addEventListener("click", async () => {
//   const input = document.getElementById("newTagInput");
//   const text = input.value.trim();
//   if (text) {
//     await fetch("/api/typed", {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({ text })
//     });
//     input.value = "";
//     reloadTyped();
//   }
    const text = document.getElementById("newTagInput").value.trim();
    const password = document.getElementById("adminPassword").value.trim();
    if (!text || !password) return alert("请输入tag和密码");

    const res = await fetch("/api/typed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, password })
    });
    const data = await res.json();
    if (res.ok) {
        reloadTyped(); // 刷新tag
    } else {
        alert("❌ " + data.error);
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

// function showEditButton(x, y) {
//   const btn = document.getElementById("editTagBtn");
//   btn.style.top = `${y + 10}px`;
//   btn.style.left = `${x + 10}px`;
//   btn.style.display = "block";
// }

function showEditButton() {
  const btn = document.getElementById("editTagBtn");
  const multipleText = document.querySelector(".multiple-text");

  if (!multipleText) return;

  // 获取 multiple-text 在页面上的位置
  const rect = multipleText.getBoundingClientRect();

  // 固定在 h3 的正上方
  btn.style.position = "absolute";
  btn.style.top = `${window.scrollY + rect.top - 40}px`; // 距离上方40px
  btn.style.left = `${window.scrollX + rect.left}px`;     // 对齐左边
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