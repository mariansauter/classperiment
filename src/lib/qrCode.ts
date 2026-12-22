const QR_VERSION = 5
const MODULE_COUNT = 37
const DATA_CODEWORDS = 108
const ERROR_CORRECTION_CODEWORDS = 26
const MAX_QR_VALUE_BYTES = 106
const ALIGNMENT_PATTERN_POSITIONS = [6, 30]
const FINDER_PATTERN = [true, false, true, true, true, false, true, false, false, false, false]
const FINDER_PATTERN_REVERSED = [...FINDER_PATTERN].reverse()
const FORMAT_INFO_L = [
    0x77c4,
    0x72f3,
    0x7daa,
    0x789d,
    0x662f,
    0x6318,
    0x6c41,
    0x6976
]

const EXP_TABLE = Array.from({ length: 512 }, () => 0)
const LOG_TABLE = Array.from({ length: 256 }, () => 0)

for (let i = 0; i < 8; i += 1) {
    EXP_TABLE[i] = 1 << i
}

for (let i = 8; i < 256; i += 1) {
    EXP_TABLE[i] = EXP_TABLE[i - 4] ^ EXP_TABLE[i - 5] ^ EXP_TABLE[i - 6] ^ EXP_TABLE[i - 8]
}

for (let i = 0; i < 255; i += 1) {
    EXP_TABLE[i + 255] = EXP_TABLE[i]
}

for (let i = 1; i < 255; i += 1) {
    LOG_TABLE[EXP_TABLE[i]] = i
}

function multiplyGalois(left: number, right: number) {
    if (left === 0 || right === 0) return 0
    return EXP_TABLE[LOG_TABLE[left] + LOG_TABLE[right]]
}

function pushBits(target: number[], value: number, bitCount: number) {
    for (let bit = bitCount - 1; bit >= 0; bit -= 1) {
        target.push((value >>> bit) & 1)
    }
}

function encodeDataCodewords(value: string) {
    const bytes = Array.from(new TextEncoder().encode(value))

    if (bytes.length > MAX_QR_VALUE_BYTES) {
        throw new Error("QR value exceeds Version 5-L byte capacity.")
    }

    const bits: number[] = []
    pushBits(bits, 0b0100, 4)
    pushBits(bits, bytes.length, 8)

    for (const byte of bytes) {
        pushBits(bits, byte, 8)
    }

    const maxBitLength = DATA_CODEWORDS * 8
    const terminatorLength = Math.min(4, maxBitLength - bits.length)

    for (let index = 0; index < terminatorLength; index += 1) {
        bits.push(0)
    }

    while (bits.length % 8 !== 0) {
        bits.push(0)
    }

    const codewords: number[] = []

    for (let index = 0; index < bits.length; index += 8) {
        let codeword = 0
        for (let bit = 0; bit < 8; bit += 1) {
            codeword = (codeword << 1) | bits[index + bit]
        }
        codewords.push(codeword)
    }

    const padBytes = [0xec, 0x11]
    let padIndex = 0
    while (codewords.length < DATA_CODEWORDS) {
        codewords.push(padBytes[padIndex % padBytes.length])
        padIndex += 1
    }

    return codewords
}

function multiplyPolynomials(left: number[], right: number[]) {
    const result = Array.from({ length: left.length + right.length - 1 }, () => 0)

    for (let leftIndex = 0; leftIndex < left.length; leftIndex += 1) {
        for (let rightIndex = 0; rightIndex < right.length; rightIndex += 1) {
            result[leftIndex + rightIndex] ^= multiplyGalois(left[leftIndex], right[rightIndex])
        }
    }

    return result
}

function createGeneratorPolynomial(degree: number) {
    let polynomial = [1]

    for (let index = 0; index < degree; index += 1) {
        polynomial = multiplyPolynomials(polynomial, [1, EXP_TABLE[index]])
    }

    return polynomial
}

function createErrorCorrectionCodewords(dataCodewords: number[]) {
    const generator = createGeneratorPolynomial(ERROR_CORRECTION_CODEWORDS)
    const buffer = [...dataCodewords, ...Array.from({ length: ERROR_CORRECTION_CODEWORDS }, () => 0)]

    for (let dataIndex = 0; dataIndex < dataCodewords.length; dataIndex += 1) {
        const factor = buffer[dataIndex]

        if (factor === 0) continue

        for (let generatorIndex = 0; generatorIndex < generator.length; generatorIndex += 1) {
            buffer[dataIndex + generatorIndex] ^= multiplyGalois(generator[generatorIndex], factor)
        }
    }

    return buffer.slice(-ERROR_CORRECTION_CODEWORDS)
}

function createBaseMatrix() {
    const modules = Array.from({ length: MODULE_COUNT }, () => Array.from({ length: MODULE_COUNT }, () => false))
    const isFunction = Array.from({ length: MODULE_COUNT }, () => Array.from({ length: MODULE_COUNT }, () => false))

    const markModule = (row: number, column: number, value: boolean) => {
        modules[row][column] = value
        isFunction[row][column] = true
    }

    const setupFinderPattern = (row: number, column: number) => {
        for (let rowOffset = -1; rowOffset <= 7; rowOffset += 1) {
            const targetRow = row + rowOffset
            if (targetRow < 0 || targetRow >= MODULE_COUNT) continue

            for (let columnOffset = -1; columnOffset <= 7; columnOffset += 1) {
                const targetColumn = column + columnOffset
                if (targetColumn < 0 || targetColumn >= MODULE_COUNT) continue

                const isOuterBorder = rowOffset >= 0 && rowOffset <= 6 && (columnOffset === 0 || columnOffset === 6)
                    || columnOffset >= 0 && columnOffset <= 6 && (rowOffset === 0 || rowOffset === 6)
                const isInnerBlock = rowOffset >= 2 && rowOffset <= 4 && columnOffset >= 2 && columnOffset <= 4

                markModule(targetRow, targetColumn, isOuterBorder || isInnerBlock)
            }
        }
    }

    const setupAlignmentPattern = (centerRow: number, centerColumn: number) => {
        if (isFunction[centerRow][centerColumn]) return

        for (let rowOffset = -2; rowOffset <= 2; rowOffset += 1) {
            for (let columnOffset = -2; columnOffset <= 2; columnOffset += 1) {
                const distance = Math.max(Math.abs(rowOffset), Math.abs(columnOffset))
                markModule(centerRow + rowOffset, centerColumn + columnOffset, distance !== 1)
            }
        }
    }

    setupFinderPattern(0, 0)
    setupFinderPattern(0, MODULE_COUNT - 7)
    setupFinderPattern(MODULE_COUNT - 7, 0)

    for (const row of ALIGNMENT_PATTERN_POSITIONS) {
        for (const column of ALIGNMENT_PATTERN_POSITIONS) {
            setupAlignmentPattern(row, column)
        }
    }

    for (let index = 8; index < MODULE_COUNT - 8; index += 1) {
        const value = index % 2 === 0

        if (!isFunction[6][index]) {
            markModule(6, index, value)
        }

        if (!isFunction[index][6]) {
            markModule(index, 6, value)
        }
    }

    for (let index = 0; index < 9; index += 1) {
        if (index === 6) continue

        markModule(8, index, false)
        markModule(index, 8, false)
    }

    for (let index = 0; index < 8; index += 1) {
        markModule(MODULE_COUNT - 1 - index, 8, false)
        markModule(8, MODULE_COUNT - 1 - index, false)
    }

    markModule(MODULE_COUNT - 8, 8, true)

    return { modules, isFunction }
}

function codewordsToBits(codewords: number[]) {
    const bits: number[] = []

    for (const codeword of codewords) {
        pushBits(bits, codeword, 8)
    }

    return bits
}

function mapDataBits(modules: boolean[][], isFunction: boolean[][], bits: number[]) {
    let bitIndex = 0
    let row = MODULE_COUNT - 1
    let direction = -1

    for (let column = MODULE_COUNT - 1; column > 0; column -= 2) {
        if (column === 6) column -= 1

        while (true) {
            for (let offset = 0; offset < 2; offset += 1) {
                const targetColumn = column - offset
                if (isFunction[row][targetColumn]) continue

                modules[row][targetColumn] = bitIndex < bits.length
                    ? bits[bitIndex] === 1
                    : false
                bitIndex += 1
            }

            row += direction

            if (row < 0 || row >= MODULE_COUNT) {
                row -= direction
                direction *= -1
                break
            }
        }
    }
}

function shouldMask(mask: number, row: number, column: number) {
    switch (mask) {
        case 0:
            return (row + column) % 2 === 0
        case 1:
            return row % 2 === 0
        case 2:
            return column % 3 === 0
        case 3:
            return (row + column) % 3 === 0
        case 4:
            return (Math.floor(row / 2) + Math.floor(column / 3)) % 2 === 0
        case 5:
            return ((row * column) % 2) + ((row * column) % 3) === 0
        case 6:
            return (((row * column) % 2) + ((row * column) % 3)) % 2 === 0
        case 7:
            return (((row + column) % 2) + ((row * column) % 3)) % 2 === 0
        default:
            return false
    }
}

function applyMask(modules: boolean[][], isFunction: boolean[][], mask: number) {
    for (let row = 0; row < MODULE_COUNT; row += 1) {
        for (let column = 0; column < MODULE_COUNT; column += 1) {
            if (isFunction[row][column]) continue
            if (shouldMask(mask, row, column)) {
                modules[row][column] = !modules[row][column]
            }
        }
    }
}

function placeFormatInfo(modules: boolean[][], mask: number) {
    const bits = FORMAT_INFO_L[mask]

    for (let index = 0; index < 15; index += 1) {
        const value = ((bits >> index) & 1) === 1

        if (index < 6) {
            modules[index][8] = value
        } else if (index < 8) {
            modules[index + 1][8] = value
        } else {
            modules[MODULE_COUNT - 15 + index][8] = value
        }

        if (index < 8) {
            modules[8][MODULE_COUNT - index - 1] = value
        } else if (index < 9) {
            modules[8][15 - index] = value
        } else {
            modules[8][14 - index] = value
        }
    }

    modules[MODULE_COUNT - 8][8] = true
}

function countRunPenalty(values: boolean[]) {
    let penalty = 0
    let runLength = 1
    let previous = values[0]

    for (let index = 1; index < values.length; index += 1) {
        if (values[index] === previous) {
            runLength += 1
            continue
        }

        if (runLength >= 5) {
            penalty += 3 + (runLength - 5)
        }

        previous = values[index]
        runLength = 1
    }

    if (runLength >= 5) {
        penalty += 3 + (runLength - 5)
    }

    return penalty
}

function matchesPattern(values: boolean[], start: number, pattern: boolean[]) {
    for (let index = 0; index < pattern.length; index += 1) {
        if (values[start + index] !== pattern[index]) {
            return false
        }
    }

    return true
}

function evaluateMask(modules: boolean[][]) {
    let penalty = 0
    let darkCount = 0

    for (let row = 0; row < MODULE_COUNT; row += 1) {
        penalty += countRunPenalty(modules[row])
        for (let column = 0; column < MODULE_COUNT; column += 1) {
            if (modules[row][column]) {
                darkCount += 1
            }
        }
    }

    for (let column = 0; column < MODULE_COUNT; column += 1) {
        const values = modules.map((row) => row[column])
        penalty += countRunPenalty(values)
    }

    for (let row = 0; row < MODULE_COUNT - 1; row += 1) {
        for (let column = 0; column < MODULE_COUNT - 1; column += 1) {
            const value = modules[row][column]
            if (
                modules[row][column + 1] === value
                && modules[row + 1][column] === value
                && modules[row + 1][column + 1] === value
            ) {
                penalty += 3
            }
        }
    }

    for (let row = 0; row < MODULE_COUNT; row += 1) {
        for (let column = 0; column <= MODULE_COUNT - FINDER_PATTERN.length; column += 1) {
            if (
                matchesPattern(modules[row], column, FINDER_PATTERN)
                || matchesPattern(modules[row], column, FINDER_PATTERN_REVERSED)
            ) {
                penalty += 40
            }
        }
    }

    for (let column = 0; column < MODULE_COUNT; column += 1) {
        const values = modules.map((row) => row[column])
        for (let row = 0; row <= MODULE_COUNT - FINDER_PATTERN.length; row += 1) {
            if (
                matchesPattern(values, row, FINDER_PATTERN)
                || matchesPattern(values, row, FINDER_PATTERN_REVERSED)
            ) {
                penalty += 40
            }
        }
    }

    const totalModules = MODULE_COUNT * MODULE_COUNT
    const darkRatio = (darkCount * 100) / totalModules
    penalty += Math.floor(Math.abs(darkRatio - 50) / 5) * 10

    return penalty
}

export function createQrMatrix(value: string) {
    const dataCodewords = encodeDataCodewords(value)
    const errorCorrectionCodewords = createErrorCorrectionCodewords(dataCodewords)
    const bits = codewordsToBits([...dataCodewords, ...errorCorrectionCodewords])

    let bestModules: boolean[][] | null = null
    let bestPenalty = Number.POSITIVE_INFINITY

    for (let mask = 0; mask < 8; mask += 1) {
        const { modules, isFunction } = createBaseMatrix()
        mapDataBits(modules, isFunction, bits)
        applyMask(modules, isFunction, mask)
        placeFormatInfo(modules, mask)

        const penalty = evaluateMask(modules)
        if (penalty < bestPenalty) {
            bestPenalty = penalty
            bestModules = modules.map((row) => [...row])
        }
    }

    if (!bestModules) {
        throw new Error("Could not create QR matrix.")
    }

    return bestModules
}

export function getQrByteLength(value: string) {
    return new TextEncoder().encode(value).length
}

export const MAX_QR_BYTE_LENGTH = MAX_QR_VALUE_BYTES
export const QR_MODULE_COUNT = MODULE_COUNT
export const QR_VERSION_NUMBER = QR_VERSION
