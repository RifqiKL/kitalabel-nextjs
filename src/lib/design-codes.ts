// Code 39: alternating bars and spaces; 1 denotes a wide element.
const CODE39: Record<string, string> = {
    "0": "000110100", "1": "100100001", "2": "001100001", "3": "101100000",
    "4": "000110001", "5": "100110000", "6": "001110000", "7": "000100101",
    "8": "100100100", "9": "001100100", "A": "100001001", "B": "001001001",
    "C": "101001000", "D": "000011001", "E": "100011000", "F": "001011000",
    "G": "000001101", "H": "100001100", "I": "001001100", "J": "000011100",
    "K": "100000011", "L": "001000011", "M": "101000010", "N": "000010011",
    "O": "100010010", "P": "001010010", "Q": "000000111", "R": "100000110",
    "S": "001000110", "T": "000010110", "U": "110000001", "V": "011000001",
    "W": "111000000", "X": "010010011", "Y": "110010010", "Z": "011010010",
    "-": "010000101", ".": "110000100", " ": "011000100", "$": "010101000",
    "/": "010100010", "+": "010001010", "%": "000101010", "*": "010010100",
};

export function barcodePath(input: string) {
    const value = input.trim().toUpperCase();
    if (!value || value.length > 40 || [...value].some((c) => c === "*" || !CODE39[c])) {
        throw new Error("Barcode mendukung 1–40 huruf, angka, spasi, dan karakter - . $ / + %.");
    }
    let x = 10;
    const parts: string[] = [];
    for (const char of `*${value}*`) {
        [...CODE39[char]].forEach((bit, i) => {
            const width = bit === "1" ? 3 : 1;
            if (i % 2 === 0) parts.push(`M${x} 0h${width}v60h-${width}Z`);
            x += width;
        });
        x += 1;
    }
    return { value, path: parts.join(" "), width: x + 9 };
}
