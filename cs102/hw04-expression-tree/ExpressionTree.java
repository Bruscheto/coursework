public class ExpressionTree {
    private Node<String> root;

    public ExpressionTree() {
        root = null;
    }

    public void buildTree(String postfix) {
        ArrayStack<Node<String>> stack = new ArrayStack<>();
        String[] parseStrings = postfix.split(" ");
        /*
         * Loop through the postfix expression, if number push a new node onto the
         * stack. If operator, pop two off the top, set as children, push back.
         * Once all processed, the stack will contain only one
         * expression tree node, which is the root of your expression
         * tree.
         */
        for (int i = 0; i < parseStrings.length; ++i) {
            if (isOperater(parseStrings[i])) {
                Node<String> rc = stack.pop();
                Node<String> lc = stack.pop();
                stack.push(new Node<String>(parseStrings[i], lc, rc));
            } else {
                stack.push(new Node<String>(parseStrings[i]));
            }
            ;
        }
        this.root = stack.pop();
    }

    private boolean isOperater(String s) {
        switch (s) {
            case "+":
            case "-":
            case "*":
            case "/":
            case "^":
                return true;
            default:
                return false;
        }
    }

    public void prefix() {
        prefix(root);
    }

    public void prefix(Node<String> t) {
        if (t != null) {
            System.out.print(t + " ");
            prefix(t.leftChild);
            prefix(t.rightChild);
        }
    }

    public void infix() {
        infix(root);
    }

    public void infix(Node<String> t) {
        if (t != null) {
            boolean needsBrackets = (t.leftChild != null || t.rightChild != null);
            if (needsBrackets) {
                System.out.print("( ");
            }
            infix(t.leftChild);
            System.out.print(t + " ");
            infix(t.rightChild);
            if (needsBrackets) {
                System.out.print(") ");
            }
        }
    }

    public void postfix() {
        postfix(root);
    }

    public void postfix(Node<String> t) {
        if (t != null) {
            postfix(t.leftChild);
            postfix(t.rightChild);
            System.out.print(t + " ");
        }
    }

    public static void main(String[] args) {
        ExpressionTree tree = new ExpressionTree();
        tree.buildTree("3 4 * 5 +");
        tree.infix();
    }
}
