public class HuffmanTree {
    HuffmanNode root;

    public HuffmanTree(HuffmanNode huff) {
        root = huff;
    }

    public void printLegend() {
        printLegend(root, "");
    }

    private void printLegend(HuffmanNode t, String s) {
        if (t.letter.length() > 1) {
            printLegend(t.left, s + "0");
            printLegend(t.right, s + "1");
        } else {
            if (t.letter.toCharArray()[0] == '\n') {
                System.out.println(String.format("\'%s\' = %s", "\\n", s));
            } else {
                System.out.println(String.format("\'%s\' = %s", t.letter, s));
            }
        }
    }

    public static BinaryHeap legendToHeap(String legend) {
        String[] s = legend.split(" ");
        HuffmanNode[] list = new HuffmanNode[s.length / 2];
        for (int i = 0; i < (s.length / 2); i += 1) {
            list[i] = new HuffmanNode(s[2 * i], Double.parseDouble(s[2 * i + 1]));
        }
        return new BinaryHeap<>(list);
    }

    public static HuffmanTree createFromHeap(BinaryHeap b) {
        while (b.getSize() > 1) {
            HuffmanNode h1 = (HuffmanNode) b.deleteMin();
            HuffmanNode h2 = (HuffmanNode) b.deleteMin();
            b.insert(new HuffmanNode(h1, h2));
        }
        return new HuffmanTree((HuffmanNode) b.deleteMin());
    }

    public static void main(String[] args) {
        BinaryHeap bheap = legendToHeap("A 20 E 24 G 3 H 4 I 17 L 6 N 5 O 10 S 8 V 1 W 2");
        bheap.printHeap();
        HuffmanTree htree = createFromHeap(bheap);
        htree.printLegend();
    }
}
