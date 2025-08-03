class Game {
    constructor(canvas, pacmanImageId, ghostImageId, levelIndex, levelMap, onWin, onLose) {
        this.canvas = document.getElementById(canvas);
        this.canvasContext = this.canvas.getContext('2d');
        this.pacmanFrames = document.getElementById(pacmanImageId);
        this.ghostFrames = document.getElementById(ghostImageId);
        this.fps = 30;
        this.oneBlockSize = 20;
        this.map = levelMap;
        this.onWin = onWin;
        this.onLose = onLose;
        // this.levelIndex = levelIndex;

        this.initConstants()
        this.initState()
        this.initEventListeners()
    }
    createRect(x, y, width, height,color) {
        this.canvasContext.fillStyle = color;
        this.canvasContext.fillRect(x, y, width, height);
    }
    initConstants(){
        this.wallColor = '#342DCA';
        this.wallInnerColor = '#000000';
        this.foodColor = '#FEB897';
        this.ghostLocations = [
            { x: 0, y: 0 },
            { x: 176, y: 0 },
            { x: 0, y: 121 },
            { x: 176, y: 121 },
        ]
    }
    initState(){
        this.score = 0;
        this.lives = 3;
        this.ghosts = [];
        this.wallSpaceWidth = this.oneBlockSize / 1.5;
        this.wallOffset = (this.oneBlockSize - this.wallSpaceWidth) / 2;
        this.ghostCount = 4;
        this.randomTargetsForGhosts = [
            { x: this.oneBlockSize, y: this.oneBlockSize},
            { x: this.oneBlockSize, y: (this.map.length - 2) * this.oneBlockSize},
            { x: (this.map[0].length - 2) * this.oneBlockSize, y: this.oneBlockSize},
            { x: (this.map[0].length - 2) * this.oneBlockSize, y: (this.map.length - 2 ) * this.oneBlockSize },
        ]
        this.foodCount = this.countFood();
        this.pacman = this.createPacman();
        this.createGhosts();
    }
    initEventListeners(){
        window.addEventListener('keydown', (event) => {
            let keyCode  = event.keyCode;
             switch (keyCode) {
                    case 37:
                    case 65:
                        this.pacman.nextDirection = DIRECTION_LEFT
                        break;
                    case 38:
                    case 87:
                        this.pacman.nextDirection = DIRECTION_UP
                        break;
                    case 39:
                    case 68:
                        this.pacman.nextDirection = DIRECTION_RIGHT
                        break;
                    case 40:
                    case 83:
                        this.pacman.nextDirection = DIRECTION_BOTTOM
                        break;
                }
        })
    }
    // game.start() runs the game
    start(){
        this.gameInterval = setInterval(this.gameLoop.bind(this), 1000/this.fps);
    }
    gameLoop(){
        this.draw();
        this.update();
    }
    update() {
        // todo
        this.pacman.moveProcess();
        this.pacman.eat()
        for (let i = 0; i < this.ghosts.length; i++) {
            this.ghosts[i].moveProcess();
        }
        if (this.pacman.checkGhostCollision()) {
            this.restartGame()
        }
        if (this.score >= this.foodCount) {
            this.drawWin()
            clearInterval(this.gameInterval)
            setTimeout(() => this.onWin(), 5000)
        }
    }
    draw(){
        this.createRect(0, 0, this.canvas.width, this.canvas.height, 'black');
        this.drawWalls();
        this.drawFoods();
        this.pacman.draw();
        this.drawScore()
        this.drawGhosts()
        this.drawLives()
    }
    drawWalls(){
        for (let i = 0; i < this.map.length; i++) {
            for (let j = 0; j < this.map[0].length; j++) {
                if (this.map[i][j] === 1) {
                    this.createRect(j * this.oneBlockSize, i * this.oneBlockSize, this.oneBlockSize, this.oneBlockSize, this.wallColor);
                }
                if (j > 0 && this.map[i][j-1] === 1) {
                    this.createRect(j*this.oneBlockSize, i * this.oneBlockSize + this.wallOffset,
                        this.wallSpaceWidth + this.wallOffset,
                        this.wallSpaceWidth,
                        this.wallInnerColor);
                }
                if (j < this.map[0].length - 1 && this.map[i][j+1] === 1) {
                    this.createRect(
                        j*this.oneBlockSize + this.wallOffset,
                        i * this.oneBlockSize + this.wallOffset,
                        this.wallSpaceWidth + this.wallOffset,
                        this.wallSpaceWidth,
                        this.wallInnerColor
                    );
                }

                if (i > 0 && this.map[i - 1][j] === 1) {
                    this.createRect(j*this.oneBlockSize + this.wallOffset,
                        i * this.oneBlockSize,
                        this.wallSpaceWidth,
                        this.wallSpaceWidth + this.wallOffset,
                        this.wallInnerColor);
                }

                if (i < this.map.length - 1 && this.map[i + 1][j] === 1) {
                    this.createRect(
                        j*this.oneBlockSize + this.wallOffset,
                        i * this.oneBlockSize + this.wallOffset,
                        this.wallSpaceWidth,
                        this.wallSpaceWidth + this.wallOffset,
                        this.wallInnerColor
                    );
                }
            }
        }
    }
    drawGhosts(){
        for (let i = 0; i < this.ghosts.length; i++) {
            this.ghosts[i].draw();
        }
    }
    drawFoods(){
        for (let i = 0; i < this.map.length; i++) {
            for (let j = 0; j < this.map[0].length; j++) {
                if (this.map[i][j] === 2) {
                    this.createRect(j * this.oneBlockSize + this.oneBlockSize / 3,
                        i * this.oneBlockSize + this.oneBlockSize /3,
                        this.oneBlockSize / 3,
                        this.oneBlockSize/3,
                        this.foodColor
                    );
                }
            }
        }
    }
    drawScore(){
        this.canvasContext.font = '25px Silkscreen'
        this.canvasContext.fillStyle = 'white'
        this.canvasContext.fillText('Score: ' + this.score,0, this.oneBlockSize * (this.map.length + 1) + 10 )
    }
    drawLives(){
        this.canvasContext.font = "25px Silkscreen"
        this.canvasContext.fillStyle = "white"
        this.canvasContext.fillText("Lives: ", 220, this.oneBlockSize * (this.map.length + 1) + 10);
        for (let i = 0; i < this.lives; i++) {
            this.canvasContext.drawImage(
                this.pacmanFrames,
                2 * this.oneBlockSize,
                0,
                this.oneBlockSize,
                this.oneBlockSize,
                350 + i * this.oneBlockSize,
                this.oneBlockSize * this.map.length + 10,
                this.oneBlockSize,
                this.oneBlockSize,
            )
        }
    }

    restartGame(){
        this.pacman = this.createPacman()
        this.createGhosts()
        this.lives--;
        if (this.lives === 0) {
            this.gameOver()
        }
    }
    gameOver(){
       this.drawGameOver();
       clearInterval(this.gameInterval);
       setTimeout(() => this.onLose(), 5000)
    }
    drawGameOver()  {
       this.canvasContext.font = "25px Silkscreen";
       this.canvasContext.fillStyle = "white";
       this.canvasContext.fillText('Game Over!', 130, 200)
    }
    drawWin(){
        this.canvasContext.font = "25px Silkscreen";
        this.canvasContext.fillStyle = "white";
        this.canvasContext.fillText('You Won!!', 135, 210);
    }

    createPacman(){
        return new Pacman(
            this.oneBlockSize,
            this.oneBlockSize,
            this.oneBlockSize,
            this.oneBlockSize,
            this.oneBlockSize / 5,
            this
        );
    }
    countFood(){
        let count = 0
        for (let i = 0; i < this.map.length; i++) {
            for (let j = 0; j < this.map[0].length; j++) {
                if (this.map[i][j] === 2) {
                    count++;
                }
            }
        }
        return count;
    }
    createGhosts(){
        this.ghosts = [];
        let frameX = 124;
        let frameY = 116;

        for (let i = 0; i < this.ghostCount; i++) {
            let newGhost = new Ghost(
                9 * this.oneBlockSize + (i % 2 === 0 ? 0 : 1) * this.oneBlockSize,
                10 * this.oneBlockSize + (i % 2 === 0 ? 0 : 1) * this.oneBlockSize,
                this.oneBlockSize,
                this.oneBlockSize,
                this.pacman.speed / 2,
                this.ghostLocations[i%4].x,
                this.ghostLocations[i%4].y,
                frameX,
                frameY,
                6+i,
                this
            )
            this.ghosts.push(newGhost)
        }
    }
}