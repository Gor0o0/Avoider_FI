function startGame() {
    const canvas = document.getElementById("game");
    const ctx = canvas.getContext("2d");
    const gameOverScreen = document.getElementById("gameOverScreen");
    const finalScore = document.getElementById("finalScore");

    document.getElementById("restartBtn").onclick = () => {
        gameOverScreen.style.display = "none";
        startGame(); // start game again
    };

    document.getElementById("menuBtn").onclick = () => {
        gameOverScreen.style.display = "none";
        document.getElementById("gameContainer").style.display = "none";
        document.getElementById("menu").style.display = "block";
    };

    let keys = {};
    let paused = false;
    let score = 0;
    let obstacleSpeed = 3;
    let bonusText = "";
    let bonusTimer = 0;
    let newRecord = false;

    let nextEventScore = 100;
    let activeEvent = null;
    let eventTimer = 0;


    document.addEventListener("keydown", e => {
        keys[e.key] = true;
    });

    document.addEventListener("keyup", e => {
        keys[e.key] = false;
    });

    canvas.width = 400;
    canvas.height = 600;

    function isColliding(a, b) {
        return (
            a.x < b.x + b.width &&
            a.x + a.width > b.x &&
            a.y < b.y + b.height &&
            a.y + a.height > b.y
        );
    }

    const player = {
        x: 200 - 20,
        y: 550,
        width: 40,
        height: 40,
        speed: 4
    };

    const bonuses = [];
    function spawnBonus() {
        const size = 20;
        const x = Math.random() * (canvas.width - size);
        bonuses.push({ 
            x, 
            y: -size, 
            width: size, 
            height: size, 
            speed: obstacleSpeed 
        });
    }


    const obstacles = [];
    function spawnObstacle() {
        const type = Math.random();
        let size, speed;

        if (type < 0.3) { //> litle and fast
            size = 25;
            speed = obstacleSpeed + 2;
        } else if (type < 0.7) { //> standart
            size = 40;
            speed = obstacleSpeed;
        } else { //> big and slow
            size = 60;
            speed = obstacleSpeed - 1;
        }

        const x = Math.random() * (canvas.width - size);
        obstacles.push({ x, y: -size, width: size, height: size, speed });
    }

    function triggerRandomEvent() {
        if (activeEvent !== null || eventTimer > 0) return;

        //> 0.01 =~ 1% chance
        if (Math.random() > 0.06) return;

        const events = ["glitch", "speedUp", "slowDown"];
        const randomEvent = events[Math.floor(Math.random() * events.length)];

        activeEvent = randomEvent;
        eventTimer = 400; //> event duration| 180 =~3 секунды

        if (randomEvent === "glitch") {
            console.log("Глитч активирован");
        } else if (randomEvent === "speedUp") {
            console.log("Ускорение активировано");
        } else if (randomEvent === "slowDown") {
            console.log("Замедление активировано");
        }
    }

    //> -=-=| Main
    function loop() {
        if (paused) {
            requestAnimationFrame(loop);
            return;
        }

        if (keys["ArrowLeft"]) {
        player.x -= player.speed;
        }
        if (keys["ArrowRight"]) {
            player.x += player.speed;
        }
        if (player.x < 0) player.x = 0;
        if (player.x + player.width > canvas.width) {
            player.x = canvas.width - player.width;
        }

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // current event effect
        if (activeEvent) {
            eventTimer--;

            if (activeEvent === "glitch") {
                //> glitch visual effect
                ctx.fillStyle = "rgba(255,255,255,0.05)";
                for (let i = 0; i < 10; i++) {
                    const x = Math.random() * canvas.width;
                    const y = Math.random() * canvas.height;
                    const w = Math.random() * 40;
                    const h = Math.random() * 10;
                    ctx.fillRect(x, y, w, h);
                }

                //> random behavior of the cube
                for (let o of obstacles) {
                    if (Math.random() < 0.02) o.x += (Math.random() < 0.5 ? -20 : 20);
                    if (Math.random() < 0.01) o.y = Math.random() * canvas.height / 2;
                    if (Math.random() < 0.005) o.y = -o.height; // suddenly apear
                }
            }

            if (activeEvent === "speedUp") {
                ctx.strokeStyle = "rgba(255,0,0,0.5)";
                ctx.lineWidth = 10;
                ctx.strokeRect(0, 0, canvas.width, canvas.height);
                obstacleSpeed = 4;
                player.speed = 5;
            }

            if (activeEvent === "slowDown") {
                ctx.strokeStyle = "rgba(0,255,0,0.5)";
                ctx.lineWidth = 10;
                ctx.strokeRect(0, 0, canvas.width, canvas.height);
                obstacleSpeed = 2;
                player.speed = 3;
            }

            //> event end
            if (eventTimer <= 0) {
                activeEvent = null;
                obstacleSpeed = 3;
                player.speed = 4;
            }
        }


        const bestScore = parseInt(localStorage.getItem("bestScore") || 0);
        ctx.font = "20px Arial";
        ctx.fillStyle = score > bestScore ? "#00ff88" : "white";
        ctx.fillText("Score: " + score, 10, 30);
        ctx.fillStyle = "white";
        ctx.fillText("Best: " + bestScore, 10, 55);

        ctx.fillRect(player.x, player.y, player.width, player.height);


        ctx.fillStyle = "red";
        for (let o of obstacles) {
            o.y += o.speed;

            //> dynamic length
            ctx.shadowColor = "rgba(255, 100, 0, 0.5)";
            ctx.shadowBlur = Math.min(o.speed * 2, 12);

            const trailLength = Math.min(o.height * o.speed * 1.5, 60); //> length limit
            const gradient = ctx.createLinearGradient(
                o.x + o.width / 2,
                o.y,
                o.x + o.width / 2,
                o.y + trailLength
            );

            gradient.addColorStop(0, "rgba(255, 0, 0, 0.05)");
            gradient.addColorStop(0.3, "rgba(255, 0, 0, 0.2)");
            gradient.addColorStop(0.7, "rgba(255, 0, 0, 0.1)");
            gradient.addColorStop(1, "rgba(255, 0, 0, 0)");

            ctx.fillStyle = gradient;

            // width becomes smaller
            const tailWidth = o.width * (1 - Math.min(o.speed / 10, 0.6));
            ctx.fillRect(
                o.x + (o.width - tailWidth) / 2,
                o.y - trailLength,
                tailWidth,
                trailLength
            );
            

            // cubes itself
            if (o.width < 30) ctx.fillStyle = localStorage.getItem("smallColor") || "orange";
            else if (o.width > 50) ctx.fillStyle = localStorage.getItem("bigColor") || "darkred";
            else ctx.fillStyle = localStorage.getItem("standardColor") || "red";

            ctx.fillRect(o.x, o.y, o.width, o.height);
        }

        ctx.fillStyle = "white";
        for (let b of bonuses) {
            b.y += b.speed;
            ctx.beginPath();
            ctx.arc(b.x + b.width/2, b.y + b.height/2, b.width/2, 0, Math.PI * 2);
            ctx.fill();
        }


        if (Math.random() < 0.02) { //> enemy spawn chance
            spawnObstacle();
        }
        if (Math.random() < 0.005) { // bonus spawn chance
            spawnBonus();
        }

        for (let o of obstacles) {
            if (isColliding(player, o)) {
                const best = parseInt(localStorage.getItem("bestScore") || 0);
                if (score > best) {
                    localStorage.setItem("bestScore", score);
                    newRecord = true;
                }

                paused = true;

                finalScore.textContent = "Ваш счёт: " + score;
                if (newRecord) {
                    finalScore.textContent += "\nНовый рекорд!";
                }

                gameOverScreen.style.display = "flex";
            }

        }
        for (let i = bonuses.length - 1; i >= 0; i--) {
            if (isColliding(player, bonuses[i])) {
                unlockEntry();
                bonuses.splice(i, 1);
                bonusText = "Новая запись!";
                bonusTimer = 60; // 60 ≈ 1 sec
            }
        }

        if (score % 500 === 0) {
            obstacleSpeed += 0.5;
        }
        score++;

        if (score >= nextEventScore) {
            triggerRandomEvent();
            nextEventScore += 100;
        }

        if (bonusTimer > 0) {
            ctx.fillStyle = "lightgreen";
            ctx.font = "18px Arial";
            ctx.fillText(bonusText, 10, 80);
            bonusTimer--;
        }


        for (let i = obstacles.length - 1; i >= 0; i--) { //> delete off-screen enemies
            if (obstacles[i].y > canvas.height) {
                obstacles.splice(i, 1);
            }
        }
        requestAnimationFrame(loop);
    }


    loop();   
}