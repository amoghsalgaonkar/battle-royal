namespace SpriteKind {
    export const Shelter = SpriteKind.create()
    export const EnemyShot = SpriteKind.create()
    export const CoverWall = SpriteKind.create()
    export const CoinDrop = SpriteKind.create()
    export const SwordSlash = SpriteKind.create()
    export const Rocket = SpriteKind.create()
}

// Player, Weapons & Battle Royale State
let coins = 50
let rivalsLeft = 15
let armorShield = 1
let wallTools = 2
let aimX = 1
let aimY = 0
let shopIndex = 0
let inShop = false

// Weapon Ownership & Active Weapon (0 = Laser Sword, 1 = Rapid Blaster, 2 = Rocket Launcher)
let ownedWeapons = [true, false, false]
let weaponNames = ["LASER SWORD", "RAPID BLASTER", "ROCKET LAUNCHER"]
let activeWeapon = 0

// Arena Setup (Wide 320x240 Island, 6 Hearts, Visible Score = Coins)
scene.setBackgroundColor(7)
info.setLife(6)
info.setScore(coins)

// Safe-Zone Shelter Base in the Center of the Island (x=160, y=120)
let shelter = sprites.create(img`
    . . . . 5 5 5 5 5 5 5 5 . . . .
    . . . 5 4 4 4 4 4 4 4 4 5 . . .
    . . 5 4 5 5 5 5 5 5 5 5 4 5 . .
    . 5 4 5 1 1 1 1 1 1 1 1 5 4 5 .
    5 4 5 1 9 9 9 9 9 9 9 9 1 5 4 5
    5 4 5 1 9 1 1 1 1 1 1 9 1 5 4 5
    5 4 5 1 9 1 5 5 5 5 1 9 1 5 4 5
    5 4 5 1 9 1 5 4 4 5 1 9 1 5 4 5
    5 4 5 1 9 1 5 4 4 5 1 9 1 5 4 5
    5 4 5 1 9 1 5 5 5 5 1 9 1 5 4 5
    5 4 5 1 9 1 1 1 1 1 1 9 1 5 4 5
    5 4 5 1 9 9 9 9 9 9 9 9 1 5 4 5
    . 5 4 5 1 1 1 1 1 1 1 1 5 4 5 .
    . . 5 4 5 5 5 5 5 5 5 5 4 5 . .
    . . . 5 4 4 4 4 4 4 4 4 5 . . .
    . . . . 5 5 5 5 5 5 5 5 . . . .
`, SpriteKind.Shelter)
shelter.setPosition(160, 120)
shelter.z = 1

// Player Fighter Sprite
let player = sprites.create(img`
    . . . . 9 9 9 9 9 9 . . . .
    . . . 9 8 8 8 8 8 8 9 . . .
    . . 9 8 1 1 8 8 1 1 8 9 . .
    . . 9 8 8 8 8 8 8 8 8 9 . . .
    . . . 9 9 9 9 9 9 9 9 . . .
    . 6 6 9 9 1 1 1 1 9 9 6 6 .
    6 8 8 9 1 9 9 9 9 1 9 8 8 6
    6 8 . 9 1 9 9 9 9 1 9 . 8 6
    . . . 9 9 9 9 9 9 9 9 . . .
    . . . 8 8 . . . . 8 8 . . .
    . . . 9 9 . . . . 9 9 . . .
`, SpriteKind.Player)
player.setPosition(160, 142)
controller.moveSprite(player, 95, 95)
scene.cameraFollowSprite(player)
player.z = 5
player.sayText("A:ATTACK B:WALL MENU:SWAP", 2400)

// Shelter Shop Catalog (Weapons, Armor & Tools)
let shopNames = [
    "RAPID BLASTER (35c)",
    "ROCKET LAUNCHER (60c)",
    "ARMOR +2 (30c)",
    "MEDKIT +2HP (25c)",
    "WALL TOOLS +3 (20c)"
]
let shopCosts = [35, 60, 30, 25, 20]

function showShopPrompt() {
    shelter.sayText("SHOP: " + shopNames[shopIndex] + " [A=BUY]")
}

function defeatEnemy(enemy: Sprite) {
    let dropX = enemy.x
    let dropY = enemy.y
    enemy.destroy(effects.disintegrate, 250)
    scene.cameraShake(3, 150)
    music.smallCrash.play()

    let coin = sprites.create(img`
        . 5 5 5 .
        5 4 1 4 5
        5 4 1 4 5
        . 5 5 5 .
    `, SpriteKind.CoinDrop)
    coin.setPosition(dropX, dropY)

    rivalsLeft += -1
    if (rivalsLeft <= 0) {
        game.splash("VICTORY ROYALE!", "FINAL COINS: " + coins)
        game.over(true)
    } else {
        player.sayText("RIVALS LEFT: " + rivalsLeft, 900)
    }
}

// Keep Player inside Island Bounds & Check Shelter Overlap
game.onUpdate(function () {
    player.x = Math.clamp(12, 308, player.x)
    player.y = Math.clamp(12, 228, player.y)

    let dx = 0
    let dy = 0
    if (controller.left.isPressed()) dx = -1
    if (controller.right.isPressed()) dx = 1
    if (controller.up.isPressed()) dy = -1
    if (controller.down.isPressed()) dy = 1
    if (dx != 0 || dy != 0) {
        aimX = dx
        aimY = dy
    }

    if (player.overlapsWith(shelter)) {
        if (!inShop) {
            inShop = true
            showShopPrompt()
        }
    } else if (inShop) {
        inShop = false
        shelter.sayText("")
    }
})

// Browse Shelter Shop Items with Left/Right while standing on Shelter
controller.left.onEvent(ControllerButtonEvent.Pressed, function () {
    if (inShop) {
        shopIndex = (shopIndex + 4) % 5
        music.knock.play()
        showShopPrompt()
    }
})

controller.right.onEvent(ControllerButtonEvent.Pressed, function () {
    if (inShop) {
        shopIndex = (shopIndex + 1) % 5
        music.knock.play()
        showShopPrompt()
    }
})

// Menu Button: Switch Equipped Weapon
controller.menu.onEvent(ControllerButtonEvent.Pressed, function () {
    for (let i = 1; i <= 3; i++) {
        let next = (activeWeapon + i) % 3
        if (ownedWeapons[next]) {
            activeWeapon = next
            music.knock.play()
            player.sayText("EQUIPPED: " + weaponNames[activeWeapon], 900)
            return
        }
    }
})

// Button A: Buy Gear inside Shelter OR Attack with Equipped Weapon
controller.A.onEvent(ControllerButtonEvent.Pressed, function () {
    if (inShop) {
        let cost = shopCosts[shopIndex]
        if (coins >= cost) {
            if (shopIndex == 0 && ownedWeapons[1]) {
                player.sayText("ALREADY OWNED!", 700)
                return
            }
            if (shopIndex == 1 && ownedWeapons[2]) {
                player.sayText("ALREADY OWNED!", 700)
                return
            }
            coins += -cost
            info.setScore(coins)
            music.powerUp.play()
            player.startEffect(effects.confetti, 250)

            if (shopIndex == 0) {
                ownedWeapons[1] = true
                activeWeapon = 1
                player.sayText("GOT RAPID BLASTER!", 900)
            } else if (shopIndex == 1) {
                ownedWeapons[2] = true
                activeWeapon = 2
                player.sayText("GOT ROCKET LAUNCHER!", 900)
            } else if (shopIndex == 2) {
                armorShield += 2
                player.sayText("ARMOR: " + armorShield, 900)
            } else if (shopIndex == 3) {
                info.changeLifeBy(2)
                player.sayText("HEALED +2!", 900)
            } else if (shopIndex == 4) {
                wallTools += 3
                player.sayText("WALLS: " + wallTools, 900)
            }
            showShopPrompt()
        } else {
            music.zapped.play()
            player.sayText("NEED " + cost + " COINS!", 800)
        }
        return
    }

    // Attack with Active Weapon!
    if (activeWeapon == 0) {
        // Weapon 0: Laser Sword Melee Slash (2 Damage + Deflects Enemy Shots)
        music.zapped.play()
        let slash = sprites.create(img`
            . . 9 9 9 9 . .
            . 9 1 1 1 1 9 .
            9 1 6 6 6 6 1 9
            9 1 6 1 1 6 1 9
            9 1 6 6 6 6 1 9
            . 9 1 1 1 1 9 .
            . . 9 9 9 9 . .
        `, SpriteKind.SwordSlash)
        slash.setPosition(player.x + aimX * 14, player.y + aimY * 14)
        slash.lifespan = 160
    } else if (activeWeapon == 1) {
        // Weapon 1: Rapid Twin Plasma Blaster
        music.pewPew.play()
        let shot1 = sprites.createProjectileFromSprite(img`
            . 5 5 .
            5 1 1 5
            5 1 1 5
            . 5 5 .
        `, player, aimX * 180 - aimY * 18, aimY * 180 + aimX * 18)
        let shot2 = sprites.createProjectileFromSprite(img`
            . 5 5 .
            5 1 1 5
            5 1 1 5
            . 5 5 .
        `, player, aimX * 180 + aimY * 18, aimY * 180 - aimX * 18)
    } else if (activeWeapon == 2) {
        // Weapon 2: Heavy Explosive Rocket Launcher
        music.smallCrash.play()
        let rocket = sprites.createProjectileFromSprite(img`
            . 2 4 5 .
            2 4 1 5 2
            2 4 1 5 2
            . 2 4 5 .
        `, player, aimX * 145, aimY * 145)
        rocket.setKind(SpriteKind.Rocket)
        rocket.startEffect(effects.fire, 400)
    }
})

// Button B: Deploy Cover Wall Tool
controller.B.onEvent(ControllerButtonEvent.Pressed, function () {
    if (wallTools > 0) {
        wallTools += -1
        music.baDing.play()
        let wall = sprites.create(img`
            4 4 4 4 4 4 4 4 4 4 4 4
            4 e 4 4 e 4 4 e 4 4 e 4
            e e e e e e e e e e e e
            4 4 e 4 4 e 4 4 e 4 4 e
            e e e e e e e e e e e e
            4 e 4 4 e 4 4 e 4 4 e 4
        `, SpriteKind.CoverWall)
        wall.setPosition(player.x + aimX * 18, player.y + aimY * 18)
        wall.z = 3
        player.sayText("WALLS LEFT: " + wallTools, 700)
    } else {
        player.sayText("BUY WALLS AT SHELTER!", 800)
    }
})

// Spawn Battle Royale Rivals
game.onUpdateInterval(2600, function () {
    if (rivalsLeft <= 0 || sprites.allOfKind(SpriteKind.Enemy).length >= 5) return

    let rival = sprites.create(img`
        . . . . 2 2 2 2 2 2 . . . .
        . . . 2 4 4 4 4 4 4 2 . . .
        . . 2 4 f f 4 4 f f 4 2 . .
        . . 2 4 4 4 4 4 4 4 4 2 . .
        . . . 2 2 2 2 2 2 2 2 . . .
        . 4 4 2 2 5 5 5 5 2 2 4 4 .
        4 2 2 2 5 2 2 2 2 5 2 2 2 4
        4 2 . 2 5 2 2 2 2 5 2 . 2 4
        . . . 2 2 2 2 2 2 2 2 . . .
        . . . 4 4 . . . . 4 4 . . .
        . . . 2 2 . . . . 2 2 . . .
    `, SpriteKind.Enemy)
    rival.setPosition(randint(0, 1) == 0 ? randint(16, 60) : randint(260, 304), randint(20, 220))
    rival.follow(player, 42)
    rival.z = 2
})

// Rivals fire plasma shots
game.onUpdateInterval(1700, function () {
    for (let enemy of sprites.allOfKind(SpriteKind.Enemy)) {
        let vx = player.x > enemy.x ? 95 : -95
        let vy = player.y > enemy.y ? 55 : -55
        let shot = sprites.createProjectileFromSprite(img`
            2 4 2
            4 5 4
            2 4 2
        `, enemy, vx, vy)
        shot.setKind(SpriteKind.EnemyShot)
    }
})

// Laser Sword Hit (2 Instant Damage + Deflects Enemy Shots)
sprites.onOverlap(SpriteKind.SwordSlash, SpriteKind.Enemy, function (slash, enemy) {
    slash.destroy()
    defeatEnemy(enemy)
})

sprites.onOverlap(SpriteKind.SwordSlash, SpriteKind.EnemyShot, function (slash, shot) {
    shot.destroy(effects.rings, 100)
})

// Rapid Blaster Hit (1 Damage)
sprites.onOverlap(SpriteKind.Projectile, SpriteKind.Enemy, function (shot, enemy) {
    shot.destroy(effects.fire, 150)
    enemy.z += -1
    if (enemy.z <= 0) {
        defeatEnemy(enemy)
    }
})

// Rocket Launcher Hit (Instant Elimination + Big Explosion)
sprites.onOverlap(SpriteKind.Rocket, SpriteKind.Enemy, function (rocket, enemy) {
    rocket.destroy(effects.fire, 300)
    scene.cameraShake(5, 250)
    music.bigCrash.play()
    defeatEnemy(enemy)
})

// Collect Dropped Coins (+25 Coins)
sprites.onOverlap(SpriteKind.Player, SpriteKind.CoinDrop, function (sprite, coin) {
    coin.destroy(effects.confetti, 150)
    coins += 25
    info.setScore(coins)
    music.baDing.play()
    player.sayText("+25 COINS!", 700)
})

// Cover Walls block enemy shots
sprites.onOverlap(SpriteKind.EnemyShot, SpriteKind.CoverWall, function (shot, wall) {
    shot.destroy(effects.fire, 100)
    wall.destroy(effects.ashes, 150)
})

// Player Damage Check
sprites.onOverlap(SpriteKind.Player, SpriteKind.EnemyShot, function (sprite, shot) {
    shot.destroy(effects.fire, 150)
    scene.cameraShake(4, 150)
    if (armorShield > 0) {
        armorShield += -1
        player.sayText("ARMOR BLOCK! (" + armorShield + ")", 700)
    } else {
        info.changeLifeBy(-1)
    }
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.Enemy, function (sprite, enemy) {
    enemy.destroy(effects.fire, 200)
    scene.cameraShake(4, 200)
    rivalsLeft = Math.max(1, rivalsLeft - 1)
    if (armorShield > 0) {
        armorShield += -1
        player.sayText("ARMOR BLOCK! (" + armorShield + ")", 700)
    } else {
        info.changeLifeBy(-1)
    }
})