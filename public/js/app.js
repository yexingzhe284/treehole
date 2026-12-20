/* ===== 树洞前端逻辑：列表渲染 / 提交校验 / AJAX 点赞 ===== */

const listEl = document.getElementById('messageList');
const nicknameEl = document.getElementById('nickname');
const contentEl = document.getElementById('content');
const errorTip = document.getElementById('errorTip');
const submitBtn = document.getElementById('submitBtn');

// 接口路径相对 <base href="/249210212/"> 解析
const API = {
  messages: 'api/messages',
  like: (id) => `api/messages/${id}/like`
};

// HTML 转义，防止留言内容破坏页面结构
function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showError(msg) {
  errorTip.textContent = msg;
  errorTip.hidden = false;
}

function clearError() {
  errorTip.hidden = true;
  errorTip.textContent = '';
}

// 渲染单条留言
function renderMessage(row) {
  const card = document.createElement('div');
  card.className = 'msg-card';
  card.innerHTML = `
    <div class="msg-head">
      <span class="nickname">${escapeHtml(row.nickname)}</span>
      <span class="province">📍 ${escapeHtml(row.province || '未知')}</span>
      <span class="msg-time">${escapeHtml(row.created_at || '')}</span>
    </div>
    <p class="msg-content">${escapeHtml(row.content)}</p>
    <div class="msg-foot">
      <button class="like-btn" onclick="likeMessage(${row.id}, this)">
        👍 <span id="like-${row.id}">${row.likes}</span>
      </button>
    </div>`;
  return card;
}

// 加载留言列表
async function loadMessages() {
  try {
    const resp = await fetch(API.messages);
    const rows = await resp.json();
    listEl.innerHTML = '';
    if (!rows || rows.length === 0) {
      listEl.innerHTML = '<p class="empty-tip">还没有留言，来做第一个倾诉者吧。</p>';
      return;
    }
    rows.forEach((row) => listEl.appendChild(renderMessage(row)));
  } catch (err) {
    listEl.innerHTML = '<p class="loading">留言加载失败，请稍后刷新重试。</p>';
  }
}

// 点赞：AJAX 无刷新，仅更新当前按钮数字
async function likeMessage(id, btn) {
  try {
    const resp = await fetch(API.like(id), { method: 'POST' });
    const data = await resp.json();
    if (!data.ok) throw new Error(data.message || '点赞失败');
    const span = document.getElementById(`like-${id}`);
    if (span) span.textContent = data.likes;
    if (btn) {
      btn.classList.add('liked');
      setTimeout(() => btn.classList.remove('liked'), 600);
    }
  } catch (err) {
    alert(err.message || '点赞失败，请稍后再试');
  }
}

// 提交留言
async function submitMessage() {
  const nickname = nicknameEl.value.trim();
  const content = contentEl.value.trim();

  // 前端校验：未输入昵称或内容时弹窗 + 红字提示，阻止请求发送
  if (!nickname || !content) {
    const msg = !nickname ? '请先填写昵称～' : '留言内容不能为空哦～';
    showError(msg);
    alert(msg);
    return;
  }
  clearError();

  submitBtn.disabled = true;
  try {
    const resp = await fetch(API.messages, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nickname, content })
    });
    const data = await resp.json();
    if (!data.ok) throw new Error(data.message || '提交失败');
    contentEl.value = '';
    await loadMessages();
  } catch (err) {
    showError(err.message || '提交失败，请稍后再试');
    alert(err.message || '提交失败，请稍后再试');
  } finally {
    submitBtn.disabled = false;
  }
}

submitBtn.addEventListener('click', submitMessage);
contentEl.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) submitMessage();
});

// 页面初始化加载
loadMessages();
