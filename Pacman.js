class Pacman {
    constructor(x, y, width, height, speed, game) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.speed = speed;
        this.direction = DIRECTION_RIGHT;
        this.nextDirection = this.direction;
        this.currentFrame = 1
        this.frameCount = 7
        this.game = game;

        setInterval(() => {
            this.changeAnimation()
        }, 100)
    }

    moveProcess() {
        this.changeDirectionIfPossible();
        this.moveForwards()
        if (this.checkCollision()) {
            this.moveBackwards();
        }
    }
    eat(){
        for (let i = 0; i < this.game.map.length; i++) {
            for (let j = 0; j < this.game.map[0].length; j++) {
                if (this.game.map[i][j] === 2 && this.getMapX() === j && this.getMapY() === i) {
                    this.game.map[i][j] = 3;
                    this.game.score++;
                }
            }
        }
    }
    moveBackwards(){
        switch (this.direction) {
            case DIRECTION_RIGHT:
                this.x -= this.speed;
                break;
            case DIRECTION_UP:
                this.y += this.speed;
                break;
            case DIRECTION_BOTTOM:
                this.y -= this.speed;
                break;
            case DIRECTION_LEFT:
                this.x += this.speed;
                break;
        }
    }
    moveForwards(){
        switch (this.direction){
            case DIRECTION_RIGHT:
                this.x += this.speed;
                break;
            case DIRECTION_UP:
                this.y -= this.speed;
                break;
            case DIRECTION_BOTTOM:
                this.y += this.speed;
                break;
            case DIRECTION_LEFT:
                this.x -= this.speed;
                break;
        }
    }
    checkCollision() {
        if (this.game.map[this.getMapY()][this.getMapX()] === 1
            || this.game.map[this.getMapYRightSide()][this.getMapX()] === 1
            || this.game.map[this.getMapY()][this.getMapXRightSide()] === 1
            || this.game.map[this.getMapYRightSide()][this.getMapXRightSide()] === 1
        ) {
            return true;
        }
        return false;
    }
    checkGhostCollision() {
        for (let i = 0; i < this.game.ghosts.length; i++){
            let ghost = this.game.ghosts[i];
            if (ghost.getMapX() === this.getMapX() && ghost.getMapY() === this.getMapY()) {
                return true;
            }
        }
        return false;
    }
    changeDirectionIfPossible() {
        if (this.direction === this.nextDirection) return
        let tempDirection = this.direction;
        this.direction = this.nextDirection
        this.moveForwards()
        if (this.checkCollision()) {
            this.moveBackwards()
            this.direction = tempDirection
        } else {
            this.moveBackwards()
        }
    }
    changeAnimation(){
        this.currentFrame = this.currentFrame === this.frameCount ? 1 : this.currentFrame + 1
    }
    draw(){
        this.game.canvasContext.save()
        this.game.canvasContext.translate(this.x + this.game.oneBlockSize / 2, this.y + this.game.oneBlockSize/2)
        this.game.canvasContext.rotate((this.direction * 90 * Math.PI) / 180)
        this.game.canvasContext.translate(-this.x - this.game.oneBlockSize / 2, -this.y - this.game.oneBlockSize/2)

        this.game.canvasContext.drawImage(
            this.game.pacmanFrames,
            (this.currentFrame - 1) * this.game.oneBlockSize,
            0, this.game.oneBlockSize, this.game.oneBlockSize, this.x, this.y, this.width, this.height
        )
        this.game.canvasContext.restore()
    }
    getMapX(){
        return parseInt(this.x / this.game.oneBlockSize);
    }
    getMapY(){
        return parseInt(this.y / this.game.oneBlockSize);
    }
    getMapXRightSide(){
        return parseInt((this.x + 0.9999 * this.game.oneBlockSize) / this.game.oneBlockSize)
    }
    getMapYRightSide(){
        return parseInt((this.y + 0.9999 * this.game.oneBlockSize) / this.game.oneBlockSize)
    }

}
