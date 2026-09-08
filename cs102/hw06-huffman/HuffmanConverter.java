import java.io.File; // Import the File class
import java.io.FileNotFoundException; // Import this class to handle errors
import java.util.Scanner; // Import the Scanner class to read text files

//constructor
public class HuffmanConverter {

    // ASCII number of characters
    public static final int NUMBER_OF_CHARACTERS = 256;

    private String contents;
    private HuffmanTree huffmanTree;
    private int count[];
    private String code[];

    // Construct using an input string.
    // Initialize count and code.
    public HuffmanConverter(String input) {
        this.contents = input;
        this.count = new int[NUMBER_OF_CHARACTERS];
        this.code = new String[NUMBER_OF_CHARACTERS];
    }

    // Record how often each character occurs and store in count.
    public void recordFrequencies() {
        char[] chars = contents.toCharArray();
        for (char c : chars) {
            count[(int) c]++;
        }
    }

    public void printFrequencies() {
        for (int i = 0; i < count.length; i++) {
            if (count[i] != 0) {
                if (i == 10) {
                    System.out.print(String.format("<%s, %d>", "\\n", count[i]));
                } else {
                    System.out.print(String.format("<%s, %d>", (char) i, count[i]));
                }
            }
        }
        System.out.println("\n");
    }

    public int countFrequencies() {
        int c = 0;
        for (int i = 0; i < count.length; i++) {
            if (count[i] != 0) {
                c++;
            }
        }
        return c;
    }

    // Construct a Huffman tree from count and
    // store the tree in huffmanTree.
    public void frequenciesToTree() {
        BinaryHeap<HuffmanNode> heap = new BinaryHeap<HuffmanNode>();
        for (int i = 0; i < count.length; i++) {
            if (count[i] > 0) {
                String s = Character.toString((char) i);
                heap.insert(new HuffmanNode(s, (double) count[i]));
            }
        }
        huffmanTree = HuffmanTree.createFromHeap(heap);
    }

    // Construct code from huffmanTree.
    public void treeToCode() {
        treeToCode(huffmanTree.root, "");
        huffmanTree.printLegend();
    }

    private void treeToCode(HuffmanNode t, String encoding) {
        if (t.letter.length() > 1) {
            treeToCode(t.left, encoding + "0");
            treeToCode(t.right, encoding + "1");
        } else {
            char c = t.letter.toCharArray()[0];
            code[(int) c] = encoding;
        }
    }

    // Encode content using code.
    public String encodeMessage() {
        String s = "";
        char[] chars = contents.toCharArray();
        for (char c : chars) {
            s += code[(int) c];
        }
        return s;
    }

    // Decode a Huffman encoding.
    public String decodeMessage(String encodedStr) {
        String s = "";
        char[] chars = encodedStr.toCharArray();
        HuffmanNode node = huffmanTree.root;
        for (int i = 0; i < chars.length; i++) {
            if (chars[i] == '0') {
                node = node.left;
            } else {
                node = node.right;
            }
            if (node.letter.length() == 1) {
                s += node.letter;
                node = huffmanTree.root;
            }
        }
        return s;
    }

    // Read an input file.
    public static String readContents(String filename) {
        String temp = "";
        try {
            File file = new File(filename);
            Scanner sc = new Scanner(file);
            while (sc.hasNextLine()) {
                temp += sc.nextLine();
                temp += "\n";
            }
            sc.close();
            return temp;
        } catch (FileNotFoundException e) {
            e.printStackTrace();
        }
        return "";
    }

    public static void main(String args[]) {
        String input = HuffmanConverter.readContents(args[0]);
        HuffmanConverter h = new HuffmanConverter(input);
        h.recordFrequencies();
        // Print a list of characters and frequencies here!
        h.printFrequencies();
        h.frequenciesToTree();
        h.treeToCode();
        // Print the Huffman encoding here!
        System.out.println("\nHuffman Encoding:");
        String encoded = h.encodeMessage();
        System.out.println(encoded + "\n");
        System.out.println("Message size in ASCII encoding: " + h.contents.length() *
                8);
        System.out.println("Message size in Huffman coding: " + encoded.length() +
                "\n");
        System.out.println(h.decodeMessage(encoded));
    }

}
