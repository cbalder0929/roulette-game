const wheel = document.getElementById("wheel");
const ball = document.getElementById("ball");
const result = document.getElementById("result");

const numbers = [
  0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6,
  27, 13, 36, 11, 30, 8, 23, 10, 5,
  24, 16, 33, 1, 20, 14, 31, 9,
  22, 18, 29, 7, 28, 12, 35, 3, 26
];

const reds = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];

const sliceAngle = 360 / numbers.length;

// build wheel
numbers.forEach((num, i) => {
  // 1. Create the colored slice
  const slice = document.createElement("div");
  slice.className = "slice";

  let color = num === 0
    ? "green"
    : reds.includes(num) ? "red" : "black";

  slice.classList.add(color);

  const angle = i * sliceAngle;
  const skew = 90 - sliceAngle;
  slice.style.transform = `rotate(${angle}deg) skewY(${skew}deg)`;
  wheel.appendChild(slice);

  // 2. Create the number label perfectly centered on the wedge
  const label = document.createElement("div");
  label.className = "number";
  label.textContent = num;

  // The center of the slice wedge in local wheel coordinates:
  // wedge is from (angle + skew) to (angle + 90) degrees clockwise from right (+X)
  // center is (angle + 90 - sliceAngle/2) from right (+X)
  // To rotate from UP (-Y) to this angle, we add 90.
  const nAngle = angle + 180 - (sliceAngle / 2);

  // Translate to the perfect radius. 
  // By NOT unrotating at the end, the top of the number faces the outside of the wheel!
  // We add an extra rotate(90deg) so the number itself is perfectly readable facing outward.
  label.style.transform = `rotate(${nAngle}deg) translateY(-160px) rotate(90deg)`;
  wheel.appendChild(label);
});

let rotation = 0;
let isSpinning = false;

function spin() {
  if (isSpinning) return;
  isSpinning = true;

  // reset transition so animation can restart
  ball.style.transition = "none";

  // force browser to register reset
  ball.offsetHeight;

  let spins = Math.floor(Math.random() * 6) + 6;
  let randAngle = Math.random() * 360;

  rotation += spins * 360 + randAngle;

  // wheel spin
  wheel.style.transform = `rotate(${rotation}deg)`;

  // ball counter-spin
  ball.style.transition = "transform 5s cubic-bezier(.2,.7,.1,1)";
  ball.style.transform =
    `translate(-50%, -50%) rotate(${-rotation * 1.4}deg) translateY(-167px)`;

  setTimeout(() => {
    // Instead of doing math, let's find the number that the ball is physically closest to!
    const ballRect = ball.getBoundingClientRect();
    const ballX = ballRect.left + ballRect.width / 2;
    const ballY = ballRect.top + ballRect.height / 2;

    const numberElements = document.querySelectorAll('.number');
    let closestNumber = null;
    let minDistance = Infinity;

    numberElements.forEach((el) => {
      const rect = el.getBoundingClientRect();
      const elX = rect.left + rect.width / 2;
      const elY = rect.top + rect.height / 2;

      const dist = Math.hypot(ballX - elX, ballY - elY);
      if (dist < minDistance) {
        minDistance = dist;
        closestNumber = el.textContent;
      }
    });

    result.textContent = "Winning Number: " + closestNumber;
    isSpinning = false;
  }, 5000);
}

// ====== Betting Board Logic ======
const bettingBoard = document.getElementById("betting-board");

// Helper to reliably get a number's color
function getNumberColor(num) {
  if (num === 0) return "green";
  return reds.includes(num) ? "red" : "black";
}

function buildBettingBoard() {
  // 1. Create the Zero Cell (spans all 3 rows vertically)
  const zeroCell = document.createElement("div");
  zeroCell.className = "bet-cell zero-cell green";
  zeroCell.textContent = "0";
  zeroCell.onclick = () => zeroCell.classList.toggle("selected");
  bettingBoard.appendChild(zeroCell);

  // 2. Create the 1-36 Grid
  // Roulette boards have 3 rows.
  // Top row: 3, 6, 9, 12 ... 36
  // Mid row: 2, 5, 8, 11 ... 35
  // Bot row: 1, 4, 7, 10 ... 34

  const rows = [
    [3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36],
    [2, 5, 8, 11, 14, 17, 20, 23, 26, 29, 32, 35],
    [1, 4, 7, 10, 13, 16, 19, 22, 25, 28, 31, 34]
  ];

  rows.forEach((rowArray, rowIndex) => {
    rowArray.forEach((num, colIndex) => {
      const cell = document.createElement("div");

      // Assign the color class dynamically
      const colorClass = getNumberColor(num);
      cell.className = `bet-cell ${colorClass}`;
      cell.textContent = num;

      // Map to CSS Grid mathematically
      // CSS Grid rows/cols are 1-indexed. Zero takes col 1.
      cell.style.gridRow = rowIndex + 1;
      cell.style.gridColumn = colIndex + 2;

      // Allow clicking to highlight bets
      cell.onclick = () => cell.classList.toggle("selected");

      bettingBoard.appendChild(cell);
    });
  });
}

// Initialize the board
buildBettingBoard();