import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);

        while (true) {
            System.out.println("Type your expression: ");
            String infix = scanner.nextLine();
            if (infix.isEmpty())
                break; // Exit if input is empty
            Converter converter = new Converter(infix);
            String postfix = converter.toPostFix();
            ExpressionTree tree = new ExpressionTree();
            tree.buildTree(postfix);
            System.out.print("Prefix: ");
            tree.prefix();
            System.out.println();
            System.out.print("Infix: ");
            tree.infix();
            System.out.println();
            System.out.print("Postfix: ");
            tree.postfix();
            System.out.println();
        }
        scanner.close();
    }
}
