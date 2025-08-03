class Ghost {
    constructor(x, y, width, height, speed, imageX, imageY, imageWidth, imageHeight, range, game) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.speed = speed;
        this.direction = DIRECTION_RIGHT;
        this.imageX = imageX;
        this.imageY = imageY;
        this.imageHeight = imageHeight;
        this.imageWidth = imageWidth;
        this.range = range;
        this.game = game;
        this.randomTargetIndex = parseInt(Math.random() * this.game.randomTargetsForGhosts.length)
        setInterval(() => {
            this.changeRandomDirection()
        }, 10000)
    }

    changeRandomDirection() {
        this.randomTargetIndex += parseInt(Math.random() * 4)
        this.randomTargetIndex = this.randomTargetIndex % 4
    }

    moveProcess() {
        if (this.isInRangeOfPacman()){
            this.target = this.game.pacman
        } else {
            this.target = this.game.randomTargetsForGhosts[this.randomTargetIndex]
        }
        this.changeDirectionIfPossible();
        this.moveForwards()
        if (this.checkCollision()) {
            this.moveBackwards();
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
    isInRangeOfPacman() {
        let xDistance = Math.abs(this.game.pacman.getMapX() - this.getMapX());
        let yDistance = Math.abs(this.game.pacman.getMapY() - this.getMapY());
        if (Math.sqrt(xDistance * xDistance + yDistance * yDistance) <= this.range) {
            return true;
        }
        return false;
    }
    changeDirectionIfPossible() {
        let tempDirection = this.direction;

        this.direction = this.calculateNewDirection(
            this.game.map,
            parseInt(this.target.x / this.game.oneBlockSize),
            parseInt(this.target.y / this.game.oneBlockSize)
        )

        if (typeof this.direction == 'undefined') {
            this.direction = tempDirection;
            return
        }

        this.moveForwards()
        if (this.checkCollision()) {
            this.moveBackwards()
            this.direction = tempDirection
        } else {
            this.moveBackwards()
        }
    }
    calculateNewDirection(map, destX, destY) {
        let mp = []
        for (let i = 0; i < map.length; i++) {
            mp[i] = this.game.map[i].slice()
        }

        let queue = [{
            x: this.getMapX(),
            y: this.getMapY(),
            moves: []
        }]

        while (queue.length > 0) {
            let poped = queue.shift()
            if (poped.x === destX && poped.y === destY) {
                return poped.moves[0]
            } else {
                mp[poped.y][poped.x] = 1
                let neighborList = this.addNeighbours(poped, mp)
                for (let i = 0; i < neighborList.length; i++) {
                    queue.push(neighborList[i])
                }
            }
        }

        return DIRECTION_UP; // default
    }
    addNeighbours(popped, mp) {
        let queue = []
        let numOfRows = mp.length;
        let numOfCols = mp[0].length;

        if (popped.x - 1 >= 0 && popped.x - 1 < numOfRows && mp[popped.y][popped.x - 1] !== 1){
            let tempMoves = popped.moves.slice()
            tempMoves.push(DIRECTION_LEFT)
            queue.push({x: popped.x - 1, y: popped.y, moves: tempMoves})
        }
        if (popped.x + 1 >= 0 && popped.x + 1 < numOfRows && mp[popped.y][popped.x + 1] !== 1){
            let tempMoves = popped.moves.slice()
            tempMoves.push(DIRECTION_RIGHT)
            queue.push({x: popped.x + 1, y: popped.y, moves: tempMoves})
        }
        if (popped.y - 1 >= 0 && popped.y - 1 < numOfRows && mp[popped.y - 1][popped.x] !== 1){
            let tempMoves = popped.moves.slice()
            tempMoves.push(DIRECTION_UP)
            queue.push({x: popped.x, y: popped.y - 1, moves: tempMoves})
        }
        if (popped.y + 1 >= 0 && popped.y + 1 < numOfRows && mp[popped.y + 1][popped.x] !== 1){
            let tempMoves = popped.moves.slice()
            tempMoves.push(DIRECTION_BOTTOM)
            queue.push({x: popped.x, y: popped.y + 1, moves: tempMoves})
        }

        return queue
    }
    draw(){
        this.game.canvasContext.save()
        this.game.canvasContext.drawImage(
            this.game.ghostFrames,
            this.imageX,
            this.imageY, this.imageWidth, this.imageHeight, this.x, this.y, this.width, this.height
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

