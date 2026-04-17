
import tkinter as tk
from tkinter import messagebox
import numpy as np
import pickle

# Eğitimli AI player sınıfı
class Player:
    def __init__(self, name):
        self.name = name
        self.states_value = {}

    def tabloAl(self, tahta):
        return str(tahta.reshape(9))

    def aksiyonSec(self, konumlar, tahta, sembol):
        max_deger = -999
        for p in konumlar:
            sonraki = tahta.copy()
            sonraki[p] = sembol
            tablo = self.tabloAl(sonraki)
            value = self.states_value.get(tablo, 0)
            if value >= max_deger:
                max_deger = value
                aksiyon = p
        return aksiyon

    def loadPolicy(self, file):
        with open(file, 'rb') as fr:
            self.states_value = pickle.load(fr)

# Oyun sınıfı
class TicTacToeGUI:
    def __init__(self, root):
        self.root = root
        self.root.title("XOX - AI ile Oyna")
        self.tahta = np.zeros((3, 3), dtype=int)
        self.buttons = [[None for _ in range(3)] for _ in range(3)]
        self.ai = Player("AI")
        self.ai.loadPolicy("policy_p1")
        self.oyuncuNumarası = -1  # -1: İnsan (O), 1: AI (X)
        self.bitti = False
        self.tahta_olustur()

    def tahta_olustur(self):
        for i in range(3):
            for j in range(3):
                btn = tk.Button(self.root, text=' ', font=('Helvetica', 32), width=5, height=2,
                                command=lambda i=i, j=j: self.hamle(i, j))
                btn.grid(row=i, column=j)
                self.buttons[i][j] = btn

    def hamle(self, i, j):
        if self.tahta[i, j] != 0 or self.bitti:
            return
        self.tahta[i, j] = -1
        self.buttons[i][j].config(text='O')
        if self.kontrol():
            return
        self.aiHamlesi()

    def aiHamlesi(self):
        konumlar = [(i, j) for i in range(3) for j in range(3) if self.tahta[i, j] == 0]
        if not konumlar:
            return
        aksiyon = self.ai.aksiyonSec(konumlar, self.tahta, 1)
        self.tahta[aksiyon] = 1
        self.buttons[aksiyon[0]][aksiyon[1]].config(text='X')
        self.kontrol()

    def kontrol(self):
        for i in range(3):
            if abs(sum(self.tahta[i, :])) == 3:
                self.goster_kazanan(self.tahta[i, 0])
                return True
            if abs(sum(self.tahta[:, i])) == 3:
                self.goster_kazanan(self.tahta[0, i])
                return True
        diag1 = sum(self.tahta[i, i] for i in range(3))
        diag2 = sum(self.tahta[i, 2 - i] for i in range(3))
        if abs(diag1) == 3:
            self.goster_kazanan(self.tahta[0, 0])
            return True
        if abs(diag2) == 3:
            self.goster_kazanan(self.tahta[0, 2])
            return True
        if not any(0 in row for row in self.tahta):
            self.goster_kazanan(0)
            return True
        return False

    def goster_kazanan(self, kazanan):
        self.bitti = True
        if kazanan == -1:
            messagebox.showinfo("Oyun Bitti", "Kazandın! 🎉")
        elif kazanan == 1:
            messagebox.showinfo("Oyun Bitti", "AI kazandı 🤖")
        else:
            messagebox.showinfo("Oyun Bitti", "Beraberlik 😐")
        self.sifirla()

    def sifirla(self):
        self.tahta = np.zeros((3, 3), dtype=int)
        for i in range(3):
            for j in range(3):
                self.buttons[i][j].config(text=' ')
        self.bitti = False

# Ana pencereyi başlat
if __name__ == "__main__":
    root = tk.Tk()
    oyun = TicTacToeGUI(root)
    root.mainloop()
