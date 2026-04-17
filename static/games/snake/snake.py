
import pygame
import random
import sys

pygame.init()

# Ekran ayarları
WIDTH, HEIGHT = 600, 600
BOX = 20
ROWS = COLS = WIDTH // BOX
screen = pygame.display.set_mode((WIDTH, HEIGHT))
pygame.display.set_caption("Yılan Oyunu")
clock = pygame.time.Clock()

# Renkler
LIGHT_GRAY = (220, 220, 220)
DARK_GRAY = (180, 180, 180)
SNAKE_HEAD = (76, 175, 80)    # yeşil tonları
SNAKE_BODY = (129, 199, 132)
FONT = pygame.font.SysFont("Arial", 28)

# Rastgele renkli yem
def random_color():
    return random.choice([
        (255, 87, 34), (255, 193, 7), (156, 39, 176), (33, 150, 243),
        (0, 188, 212), (255, 64, 129)
    ])

# Başlangıç durumu
snake = [(10, 10)]
direction = (1, 0)
food = (random.randint(0, COLS - 1), random.randint(0, ROWS - 1))
food_color = random_color()
score = 0
game_over = False
started = False

def draw_grid():
    for y in range(ROWS):
        for x in range(COLS):
            rect = pygame.Rect(x * BOX, y * BOX, BOX, BOX)
            pygame.draw.rect(screen, LIGHT_GRAY if (x + y) % 2 == 0 else DARK_GRAY, rect)

def draw_snake():
    for i, (x, y) in enumerate(snake):
        color = SNAKE_HEAD if i == 0 else SNAKE_BODY
        pygame.draw.rect(screen, color, pygame.Rect(x * BOX, y * BOX, BOX, BOX))

def draw_food():
    x, y = food
    pygame.draw.rect(screen, food_color, pygame.Rect(x * BOX, y * BOX, BOX, BOX))

def reset_game():
    global snake, direction, food, score, game_over, food_color, started
    snake = [(10, 10)]
    direction = (1, 0)
    food = (random.randint(0, COLS - 1), random.randint(0, ROWS - 1))
    food_color = random_color()
    score = 0
    game_over = False
    started = True

def draw_buttons():
    msg = "Başlamak için SPACE'e bas" if not started else "Yeniden başlamak için R"
    text = FONT.render(msg, True, (0, 0, 0))
    screen.blit(text, (WIDTH//2 - text.get_width()//2, HEIGHT//2 - 20))

def main_loop():
    global direction, food, score, game_over, food_color, started

    while True:
        screen.fill((0, 0, 0))
        draw_grid()

        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                pygame.quit()
                sys.exit()

            elif event.type == pygame.KEYDOWN:
                if event.key == pygame.K_SPACE and not started:
                    reset_game()
                if event.key == pygame.K_r and game_over:
                    reset_game()
                if event.key == pygame.K_UP and direction != (0, 1):
                    direction = (0, -1)
                elif event.key == pygame.K_DOWN and direction != (0, -1):
                    direction = (0, 1)
                elif event.key == pygame.K_LEFT and direction != (1, 0):
                    direction = (-1, 0)
                elif event.key == pygame.K_RIGHT and direction != (-1, 0):
                    direction = (1, 0)

        if started and not game_over:
            head_x, head_y = snake[0]
            new_head = (head_x + direction[0], head_y + direction[1])

            # Çarpma kontrolleri
            if (
                new_head in snake or
                not (0 <= new_head[0] < COLS) or
                not (0 <= new_head[1] < ROWS)
            ):
                game_over = True
            else:
                snake.insert(0, new_head)
                if new_head == food:
                    score += 1
                    food = (random.randint(0, COLS - 1), random.randint(0, ROWS - 1))
                    food_color = random_color()
                else:
                    snake.pop()

        draw_snake()
        draw_food()
        score_text = FONT.render(f"Skor: {score}", True, (0, 0, 0))
        screen.blit(score_text, (10, 10))

        if not started or game_over:
            draw_buttons()

        pygame.display.flip()
        clock.tick(8)  # Yavaşlatılmış hız

if __name__ == "__main__":
    main_loop()
