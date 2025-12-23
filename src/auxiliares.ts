export function intTOfloatW0(int: number): number { // any integer turned to sloat with leading 0; example: 129 -> 0.129
    const intString = int.toString();
    return parseFloat("0." + intString);
}