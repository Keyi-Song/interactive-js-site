// --------- basic setup ---------
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// sizes (on canvas, not original pixels)
const PROTO_WIDTH = 120;
const PROTO_HEIGHT = 120;
const PIECE_WIDTH = 90;
const PIECE_HEIGHT = 90;

// image paths (modify extension if not .png)
const protoFourSrc = 'images/four-panel grid/proto1.png';
const protoSixSrc = 'images/six-panel grid/proto2.png';

// four-panel grid pieces: 1–7
const fourPanelPiecesSrc = [
  'images/four-panel grid/1.png',
  'images/four-panel grid/2.png',
  'images/four-panel grid/3.png',
  'images/four-panel grid/4.png',
  'images/four-panel grid/5.png',
  'images/four-panel grid/6.png',
  'images/four-panel grid/7.png'
];

// six-panel grid pieces: 1–16, 18–20
const sixPanelPiecesSrc = [
  'images/six-panel grid/1.png',
  'images/six-panel grid/2.png',
  'images/six-panel grid/3.png',
  'images/six-panel grid/4.png',
  'images/six-panel grid/5.png',
  'images/six-panel grid/6.png',
  'images/six-panel grid/7.png',
  'images/six-panel grid/8.png',
  'images/six-panel grid/9.png',
  'images/six-panel grid/10.png',
  'images/six-panel grid/11.png',
  'images/six-panel grid/12.png',
  'images/six-panel grid/13.png',
  'images/six-panel grid/14.png',
  'images/six-panel grid/15.png',
  'images/six-panel grid/16.png',
  'images/six-panel grid/18.png',
  'images/six-panel grid/19.png',
  'images/six-panel grid/20.png'
];

// all visible objects live here
// sprite = { x, y, width, height, image, isPrototype, kind, set }
const sprites = [];

let protoFourSprite = null;
let protoSixSprite = null;

let draggingSprite = null;
let dragOffsetX = 0;
let dragOffsetY = 0;

// --------- create CLEAR button (top-right) ---------
const clearButton = document.createElement('button');
clearButton.textContent = 'CLEAR';
clearButton.id = 'clearButton';
Object.assign(clearButton.style, {
  position: 'fixed',
  top: '20px',
  right: '20px',
  padding: '8px 16px',
  fontSize: '14px',
  cursor: 'pointer',
  zIndex: '10'
});
document.body.appendChild(clearButton);

// clicking CLEAR: remove all pieces, keep prototypes
clearButton.addEventListener('click', () => {
  // keep only prototypes
  for (let i = sprites.length - 1; i >= 0; i--) {
    if (!sprites[i].isPrototype) {
      sprites.splice(i, 1);
    }
  }
});

// --------- resize canvas ---------
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  updatePrototypePositions();
}

window.addEventListener('resize', resizeCanvas);

// --------- helpers ---------
function createImage(src) {
  const img = new Image();
  img.src = src;
  return img;
}

// create proto sprites if not exist, and position them on the left side
function updatePrototypePositions() {
  const marginLeft = 20;
  const marginTop = 40;
  const gap = 20;

  if (!protoFourSprite) {
    protoFourSprite = {
      x: marginLeft,
      y: marginTop,
      width: PROTO_WIDTH,
      height: PROTO_HEIGHT,
      image: createImage(protoFourSrc),
      isPrototype: true,
      kind: 'four',
      set: 'four'
    };
    sprites.push(protoFourSprite);
  } else {
    protoFourSprite.x = marginLeft;
    protoFourSprite.y = marginTop;
    protoFourSprite.width = PROTO_WIDTH;
    protoFourSprite.height = PROTO_HEIGHT;
  }

  if (!protoSixSprite) {
    protoSixSprite = {
      x: marginLeft,
      y: marginTop + PROTO_HEIGHT + gap,
      width: PROTO_WIDTH,
      height: PROTO_HEIGHT,
      image: createImage(protoSixSrc),
      isPrototype: true,
      kind: 'six',
      set: 'six'
    };
    sprites.push(protoSixSprite);
  } else {
    protoSixSprite.x = marginLeft;
    protoSixSprite.y = marginTop + PROTO_HEIGHT + gap;
    protoSixSprite.width = PROTO_WIDTH;
    protoSixSprite.height = PROTO_HEIGHT;
  }
}

function randomFromArray(arr) {
  const i = Math.floor(Math.random() * arr.length);
  return arr[i];
}

function spawnPieceAt(setName, x, y) {
  let src;
  if (setName === 'four') {
    src = randomFromArray(fourPanelPiecesSrc);
  } else if (setName === 'six') {
    src = randomFromArray(sixPanelPiecesSrc);
  } else {
    return;
  }

  const img = createImage(src);

  const pieceSprite = {
    x: x - PIECE_WIDTH / 2,
    y: y - PIECE_HEIGHT / 2,
    width: PIECE_WIDTH,
    height: PIECE_HEIGHT,
    image: img,
    isPrototype: false,
    kind: 'piece',
    set: setName
  };

  sprites.push(pieceSprite);
}

function isPointInSprite(x, y, sprite) {
  return (
    x >= sprite.x &&
    x <= sprite.x + sprite.width &&
    y >= sprite.y &&
    y <= sprite.y + sprite.height
  );
}

function getMousePos(evt) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: evt.clientX - rect.left,
    y: evt.clientY - rect.top
  };
}

// --------- mouse events ---------
canvas.addEventListener('mousedown', (evt) => {
  const { x, y } = getMousePos(evt);

  // go from top-most to bottom
  for (let i = sprites.length - 1; i >= 0; i--) {
    const sprite = sprites[i];
    if (isPointInSprite(x, y, sprite)) {
      if (sprite.isPrototype) {
        // clicking proto: spawn new piece
        spawnPieceAt(sprite.set, x, y);
      } else {
        // clicking piece: start dragging
        draggingSprite = sprite;
        dragOffsetX = x - sprite.x;
        dragOffsetY = y - sprite.y;

        // bring to front
        sprites.splice(i, 1);
        sprites.push(sprite);
      }
      return;
    }
  }
});

canvas.addEventListener('mousemove', (evt) => {
  if (!draggingSprite) return;
  const { x, y } = getMousePos(evt);
  draggingSprite.x = x - dragOffsetX;
  draggingSprite.y = y - dragOffsetY;
});

canvas.addEventListener('mouseup', () => {
  draggingSprite = null;
});

canvas.addEventListener('mouseleave', () => {
  draggingSprite = null;
});

// --------- main render loop ---------
function draw() {
  // white background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // draw all sprites
  sprites.forEach(sprite => {
    if (!sprite.image) return;
    ctx.drawImage(
      sprite.image,
      sprite.x,
      sprite.y,
      sprite.width,
      sprite.height
    );
  });

  // instruction text (English)
  ctx.fillStyle = '#000000';
  ctx.font = '16px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(
    'Click proto1 or proto2 on the left to spawn tiles. Drag tiles to move them. Use CLEAR to reset.',
    20,
    canvas.height - 20
  );

  requestAnimationFrame(draw);
}

// --------- init ---------
resizeCanvas();
updatePrototypePositions();
draw();
