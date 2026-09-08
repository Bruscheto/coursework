import java.util.*;

public class Converter {
    String s;

    public Converter(String s) {
        this.s = s;
    }

    List<String> tokenized(String s) {
        return ParserHelper.parse(s.toCharArray());
    }

    public String toPostFix() {
        List<String> exp = tokenized(s);
        ArrayStack<String> stack = new ArrayStack<>();
        String result = "";
        for (int i = 0; i < exp.size(); ++i) {
            String var = exp.get(i);
            // If operand append to result string
            if (!isOperater(var) && !isParen(var)) {
                if (result.isEmpty()) {
                    result += var;
                } else {
                    result += " " + var;
                }
            }
            // If ( then push and wait for )
            else if (var.equals("(")) {
                stack.push(var);
            }
            // If ) then pop until (, then pop ( as well
            else if (var.equals(")")) {
                while (!stack.top().equals("(")) {
                    result += " " + stack.pop();
                }
                stack.pop();
            }
            // If operator: (1) if the top of the stack has higher/equal prec, the top of
            // the stack should be compute first
            // (2) if not, then the current should be compute first
            else {
                while (!stack.isEmpty() && (prec(var) <= prec(stack.top()))) {
                    result += " " + stack.pop();
                }
                stack.push(var);
            }
        }
        while (!stack.isEmpty()) {
            result += " " + stack.pop();
        }
        return result;
    }

    boolean isOperater(String s) {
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

    boolean isParen(String s) {
        switch (s) {
            case "(":
            case ")":
                return true;
            default:
                return false;
        }
    }

    int prec(String s) {
        switch (s) {
            case "+":
            case "-":
                return 1;
            case "*":
            case "/":
                return 2;
            case "^":
                return 3;
            default:
                return 0;
        }
    }

    public static void main(String[] args) {
    }
}
