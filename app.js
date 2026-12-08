(function () {
  'use strict';

  var DEFAULT_MENU = ['鸡腿饭', '牛肉面', '麻辣烫', '寿司', '盖浇饭', '馄饨', '沙拉', '汉堡'];
  var ROLL_GIFS = [
    './assets/paint/naiwa-stickers/s064.gif',
    './assets/paint/naiwa-stickers/s062.gif',
    './assets/paint/naiwa-stickers/s061.gif',
    './assets/paint/naiwa-stickers/s060.gif',
    './assets/paint/naiwa-stickers/s053.gif',
    './assets/paint/naiwa-stickers/s052.gif',
    './assets/paint/naiwa-stickers/s051.gif',
    './assets/paint/naiwa-stickers/s046.gif',
    './assets/paint/naiwa-stickers/s043.gif',
    './assets/paint/naiwa-stickers/s034.gif',
    './assets/paint/naiwa-stickers/s033.gif',
    './assets/paint/naiwa-stickers/s032.gif'
  ];
  var rollSequence = 0;
  var menu = DEFAULT_MENU.slice();
  var history = [];
  var busy = false;
  var lastPick = '';
  var menuList = document.getElementById('menu-list');
  var addForm = document.getElementById('add-form');
  var input = document.getElementById('new-option');
  var menuNote = document.getElementById('menu-note');
  var rollButton = document.getElementById('roll-button');
  var rollLabel = document.getElementById('roll-label');
  var stage = document.getElementById('stage');
  var stageKicker = document.getElementById('stage-kicker');
  var resultTitle = document.getElementById('result-title');
  var stageHint = document.getElementById('stage-hint');
  var candidateCount = document.getElementById('candidate-count');
  var roundCount = document.getElementById('round-count');
  var diceWrap = document.getElementById('dice-wrap');
  var diceFace = document.getElementById('dice-face');
  var rollingSticker = document.querySelector('.rolling-sticker');
  var historyList = document.getElementById('history-list');
  var emptyHistory = document.getElementById('empty-history');
  var historyBadge = document.getElementById('history-badge');

  function drawMenu() {
    var fragment = document.createDocumentFragment();
    menu.forEach(function (food) {
      var item = document.createElement('li');
      var isLast = food === lastPick;
      item.className = 'menu-item' + (isLast ? ' is-last' : '');
      var label = document.createElement('span');
      label.className = 'menu-item-label';
      label.textContent = food;
      var remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'remove-option';
      remove.setAttribute('aria-label', '删除 ' + food);
      remove.setAttribute('data-remove', food);
      remove.textContent = '×';
      item.appendChild(label);
      item.appendChild(remove);
      fragment.appendChild(item);
    });
    menuList.textContent = '';
    menuList.appendChild(fragment);
    candidateCount.textContent = String(menu.length);
    rollButton.disabled = busy || menu.length === 0;
    if (!menu.length) {
      menuNote.textContent = '至少添加一种午餐，才能开始抽选。';
    } else if (menu.length === 1) {
      menuNote.textContent = '菜单只有一种选择；再加几道，骰子会更有惊喜。';
    } else {
      menuNote.textContent = '菜单只在本次打开期间保留，随时可以编辑。';
    }
  }

  function drawHistory() {
    historyList.textContent = '';
    emptyHistory.hidden = history.length > 0;
    historyBadge.textContent = history.length + ' 次';
    history.slice(0, 5).forEach(function (entry, index) {
      var row = document.createElement('li');
      row.className = 'history-row';
      var number = document.createElement('span');
      number.className = 'history-number';
      number.textContent = String(history.length - index).padStart(2, '0');
      var food = document.createElement('span');
      food.className = 'history-food';
      food.textContent = entry.food;
      var time = document.createElement('time');
      time.className = 'history-time';
      time.textContent = entry.time;
      row.appendChild(number);
      row.appendChild(food);
      row.appendChild(time);
      historyList.appendChild(row);
    });
  }

  function randomIndex(length) {
    return Math.floor(Math.random() * length);
  }

  function clockLabel() {
    var now = new Date();
    return String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
  }

  function captureRollingFrame() {
    if (!rollingSticker.complete || !rollingSticker.naturalWidth || !rollingSticker.naturalHeight) return '';
    try {
      var canvas = document.createElement('canvas');
      canvas.width = rollingSticker.naturalWidth;
      canvas.height = rollingSticker.naturalHeight;
      var context = canvas.getContext('2d');
      if (!context) return '';
      context.drawImage(rollingSticker, 0, 0, canvas.width, canvas.height);
      return canvas.toDataURL('image/png');
    } catch (error) {
      return '';
    }
  }

  function roll() {
    if (busy || !menu.length) return;
    busy = true;
    drawMenu();
    var eligible = menu.filter(function (food) { return menu.length < 2 || food !== lastPick; });
    var target = eligible[randomIndex(eligible.length)];
    diceWrap.classList.remove('has-rolled');
    diceFace.src = './assets/paint/nailong-profile-cutout.png';
    rollSequence += 1;
    rollingSticker.src = ROLL_GIFS[randomIndex(ROLL_GIFS.length)] + '?roll=' + rollSequence;
    var started = Date.now();
    var duration = 1180;
    var delay = 55;
    stage.classList.remove('is-result');
    diceWrap.classList.add('is-rolling');
    stageKicker.textContent = '命运正在转动…';
    resultTitle.textContent = '会是哪一道？';
    stageHint.textContent = '骰子停下就揭晓';
    roundCount.textContent = '正在抽选';
    rollLabel.textContent = '骰子滚动中…';
    rollButton.disabled = true;

    function tick() {
      var elapsed = Date.now() - started;
      if (elapsed >= duration) {
        finish();
        return;
      }
      resultTitle.textContent = menu[randomIndex(menu.length)];
      delay = Math.min(190, delay + 12);
      window.setTimeout(tick, Math.min(delay, duration - elapsed));
    }

    function finish() {
      var resultFrame = captureRollingFrame();
      if (resultFrame) diceFace.src = resultFrame;
      diceWrap.classList.remove('is-rolling');
      diceWrap.classList.add('has-rolled');
      stage.classList.add('is-result');
      lastPick = target;
      resultTitle.textContent = target;
      stageKicker.textContent = '今日午餐，就决定是它';
      stageHint.textContent = '不纠结啦，开饭！';
      roundCount.textContent = '第 ' + (history.length + 1) + ' 次';
      rollLabel.textContent = '再掷一次';
      busy = false;
      history.unshift({ food: target, time: clockLabel() });
      drawMenu();
      drawHistory();
    }

    window.setTimeout(tick, delay);
  }

  addForm.addEventListener('submit', function (event) {
    event.preventDefault();
    var value = input.value.trim();
    if (!value) {
      menuNote.textContent = '写下一道想吃的午餐再添加吧。';
      input.focus();
      return;
    }
    if (menu.indexOf(value) !== -1) {
      menuNote.textContent = '这道已经在菜单里啦。';
      input.select();
      return;
    }
    menu.push(value);
    input.value = '';
    drawMenu();
    input.focus();
  });

  menuList.addEventListener('click', function (event) {
    var target = event.target;
    if (!target || !target.getAttribute('data-remove') || busy) return;
    var food = target.getAttribute('data-remove');
    menu = menu.filter(function (item) { return item !== food; });
    drawMenu();
  });

  document.getElementById('reset-button').addEventListener('click', function () {
    if (busy) return;
    menu = DEFAULT_MENU.slice();
    lastPick = '';
    drawMenu();
    menuNote.textContent = '默认菜单已恢复。';
  });

  rollButton.addEventListener('click', roll);
  drawMenu();
  drawHistory();
}());
