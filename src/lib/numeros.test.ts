import { describe, expect, it } from 'vitest'

import { Decimal } from '../core'
import {
  completarReais,
  contaDaCalculadora,
  digitarReais,
  enxuto,
  lerBR,
  lerColado,
  marcasAntes,
  paraDigitarReais,
  porcento,
  posicaoDaMarca,
  reais,
} from './numeros'

describe('leitura', () => {
  it.each([
    ['117,65', '117.65'],
    ['1.234,56', '1234.56'],
    ['1.500', '1500'],
    ['1.234.567', '1234567'],
    ['1.5', '1.5'],
    ['0.125', '0.125'],
    ['R$ 60', '60'],
    ['6,73%', '6.73'],
    ['-5', '-5'],
    [',5', '0.5'],
    ['.5', '0.5'],
  ])('%s → %s', (entrada, saida) => expect(lerBR(entrada)).toBe(saida))
  it.each(['', 'abc', '1,2,3', '12.34,5', '1e5', ',', '.', '--1'])('recusa %j', (t) =>
    expect(lerBR(t)).toBeNull(),
  )
})

describe('valor em reais enquanto digita', () => {
  it.each([
    ['', ''],
    ['4', '4'],
    ['4500', '4.500'],
    ['45000', '45.000'],
    ['1234567', '1.234.567'],
    // os pontos já postos saem e voltam no lugar certo
    ['45.0001', '450.001'],
    ['4.5000', '45.000'],
    ['45000,', '45.000,'],
    ['45000,5', '45.000,5'],
    ['45000,555', '45.000,55'],
    [',5', '0,5'],
    ['0012', '12'],
    ['0,05', '0,05'],
    ['1,2,3', '1,23'],
    ['R$ 12a', '12'],
    ['-5', '5'],
  ])('%j → %j', (entrada, saida) => expect(digitarReais(entrada)).toBe(saida))

  it('ao sair, completa os centavos', () => {
    expect(completarReais('45.000')).toBe('45.000,00')
    expect(completarReais('0,5')).toBe('0,50')
    expect(completarReais('12,')).toBe('12,00')
    expect(completarReais('1.234.567,8')).toBe('1.234.567,80')
    // vazio não vira zero, e o que não é número fica para o erro aparecer
    expect(completarReais('')).toBe('')
    expect(completarReais('abc')).toBe('abc')
    expect(completarReais('-5')).toBe('-5')
    expect(completarReais('5,899')).toBe('5,899')
  })

  it('valor colado ou salvo antes é lido como o app lê', () => {
    expect(paraDigitarReais('45000.50')).toBe('45.000,50')
    expect(paraDigitarReais('R$ 1.234,56')).toBe('1.234,56')
    expect(paraDigitarReais('12.5')).toBe('12,5')
    // ponto com três algarismos é milhar, como em todo o app
    expect(paraDigitarReais('1.500')).toBe('1.500')
    expect(paraDigitarReais('45.000,00')).toBe('45.000,00')
    expect(paraDigitarReais('5,899')).toBe('5,899')
  })

  it.each([
    ['45000.50', '45.000,50'],
    ['R$ 1.234,56', '1.234,56'],
    ['1,234.56', '1.234,56'],
    ['1,234,567', '1.234.567'],
    ['12,50/kg', '12,50'],
    ['50 reais', '50'],
    // ambíguo: no Brasil, vírgula é decimal
    ['1,23', '1,23'],
    ['-50', null],
    ['−R$ 50,00', null],
    ['1e3', null],
    ['10 a 20', null],
    ['10\n20', null],
    ['10\t200,50', null],
    ['R$ 1 234,56', '1.234,56'],
    ['12,50 m2', null],
    // cortar a terceira casa daria outro número: volta inteiro, e a conta aponta o erro
    ['5,899', '5,899'],
    ['0.004', '0,004'],
    ['1,234', '1,234'],
    ['R$ 1.234,5678', '1.234,5678'],
    ['45,500', '45,50'],
    ['abc', null],
    ['', null],
  ])('colado "%s" → %s', (texto, valor) => expect(lerColado(texto)).toBe(valor))

  it('o cursor fica no mesmo algarismo quando um ponto entra', () => {
    // digitou o quinto zero: "4.5000|" vira "45.000|"
    expect(posicaoDaMarca('45.000', marcasAntes('4.5000', 6))).toBe(6)
    // corrigindo no meio: "45.0|00" com um 1 → "450.1|00"
    expect(posicaoDaMarca('450.100', marcasAntes('45.0100', 5))).toBe(5)
    expect(posicaoDaMarca('45.000', 0)).toBe(0)
    expect(posicaoDaMarca('4', 9)).toBe(1)
  })
})

describe('exibição', () => {
  it('reais', () => {
    expect(reais(new Decimal('1234567.5'))).toBe('R$ 1.234.567,50')
    expect(reais(new Decimal('-18.88'))).toBe('−R$ 18,88')
    expect(reais(new Decimal('-0.001'))).toBe('R$ 0,00')
  })
  it('percentual e divisor sem zeros sobrando', () => {
    expect(porcento(new Decimal('0.2'))).toBe('20%')
    expect(porcento(new Decimal('0.230769'))).toBe('23,08%')
    expect(enxuto(new Decimal('0.442720'), 6)).toBe('0,44272')
  })
})

describe('dois números num campo só', () => {
  it.each(['10 20', '10\n20', '10\t20', '1 5', '12 3456', '10\n200'])('%j não é um número', (t) => {
    expect(lerBR(t)).toBeNull()
  })
  it.each([
    ['1 000', '1000'],
    ['R$ 1 234,56', '1234.56'],
    ['1 234.56', '1234.56'],
    ['12 ', '12'],
    ['12 kg'.replace(' kg', ' %'), '12'],
  ])('%j continua valendo', (t, lido) => {
    expect(lerBR(t)).toBe(lido)
  })
})

describe('a conta na calculadora', () => {
  it('fecha com o preço, dos centavos aos milhões', () => {
    let casasAMais = 0
    for (let i = 1; i <= 6000; i++) {
      const custo = new Decimal(i * i * 0.37 + i / 7).toDecimalPlaces(i % 2 ? 2 : 9)
      const divisor = new Decimal(1).minus(
        new Decimal(200 + (i % 500)).dividedBy(i % 3 ? 997 : 1000).toDecimalPlaces(15),
      )
      const c = contaDaCalculadora(custo, divisor)
      const digitado = new Decimal(lerBR(c.custo)!).dividedBy(lerBR(enxuto(divisor, c.casas))!)
      expect(digitado.toFixed(2)).toBe(custo.dividedBy(divisor).toFixed(2))
      if (c.casas > 6) casasAMais++
    }
    expect(casasAMais).toBeGreaterThan(0)
  })
  it('não põe casas a mais quando não precisa', () => {
    expect(contaDaCalculadora(new Decimal(14), new Decimal('0.52'))).toEqual({
      custo: 'R$ 14,00',
      casas: 6,
    })
  })
})
