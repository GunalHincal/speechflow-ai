
import pygame
import sys

pygame.init()

WIDTH, HEIGHT = 600, 400
screen = pygame.display.set_mode((WIDTH, HEIGHT))
pygame.display.set_caption("BattleStar")

clock = pygame.time.Clock()

# Renkler
BLACK = (0, 0, 0)
BLUE = (0, 120, 255)
RED = (255, 50, 50)

# Uzay gemisi
ship = pygame.Rect(WIDTH // 2 - 20, HEIGHT - 30, 40, 20)
bullets = []

running = True
while running:
    screen.fill(BLACK)

    for event in pygame.event.get():
        if event.type == pygame.QUIT:
            running = False

        # Ateş etme
        if event.type == pygame.KEYDOWN:
            if event.key == pygame.K_SPACE:
                bullets.append(pygame.Rect(ship.centerx - 2, ship.top, 4, 10))

    keys = pygame.key.get_pressed()
    if keys[pygame.K_LEFT] and ship.left > 0:
        ship.x -= 5
    if keys[pygame.K_RIGHT] and ship.right < WIDTH:
        ship.x += 5

    # Mermileri hareket ettir
    for bullet in bullets[:]:
        bullet.y -= 10
        if bullet.bottom < 0:
            bullets.remove(bullet)

    # Çizimler
    pygame.draw.rect(screen, BLUE, ship)
    for bullet in bullets:
        pygame.draw.rect(screen, RED, bullet)

    pygame.display.flip()
    clock.tick(60)

pygame.quit()
sys.exit()
