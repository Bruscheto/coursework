
package edu.nyu.cs.assignment6;

/**
 * A virtual moped, roaming the streets of New York.
 * The signatures of a few methods are given and must be completed and used as
 * indicated.
 * Create as many additional properties or methods as you want, as long as the
 * given methods behave as indicated in the instructions.
 * Follow good object-oriented design, especially the principles of abstraction
 * (i.e. the black box metaphor) and encapsulation (i.e. methods and properties
 * belonging to specific objects), as we have learned them.
 * The rest is up to you.
 */
public class Moped {
    int street;
    int avenue;
    String direction;
    int gas = 100;
    boolean isParked;

    /**
     * Constructs a moped initialized to 10th St. and 5th Ave., facing South.
     * This constructor should not take in any arguments and utilize the other
     * constructor.
     */

    public Moped() {
        // Start the moped life at 10th St. and 5th Ave., facing South.
        street = 10;
        avenue = 5;
        direction = "south";

    }

    /**
     * Constructs a moped initialized to the provided parameters
     *
     * @param street    int the street the moped is initially placed at
     * @param avenue    int avenue the moped is initially placed at
     * @param direction String "north","south","east","west" indicating the initial
     *                  direction of the moped
     */

    public Moped(int street, int avenue, String direction) {
        // please fill this out
        this.street = street;
        this.avenue = avenue;
        this.direction = direction;
    }

    /**
     * Sets the orientation of the moped to a particular cardinal direction.
     *
     * @param orientation A string representing which cardinal direction at which to
     *                    set the orientation of the moped. E.g. "north", "south",
     *                    "east", or "west".
     */
    public void setOrientation(String orientation) {
        this.direction = orientation;
    }

    /**
     * Returns the current orientation of the moped, as a lowercase String.
     * E.g. "north", "south", "east", or "west".
     *
     * @return The current orientation of the moped, as a lowercase String.
     */
    public String getOrientation() {
        return direction;
    }

    /**
     * Prints the current location, by default exactly following the format:
     * Now at 12th St. and 5th Ave, facing South.
     *
     * If the current location is associated with location-based advertising, this
     * method should print exactly following format:
     * Now at 12th St. and 4th Ave, facing West. Did you know The Strand has 18
     * Miles of new, used and rare books, and has been in business since 1927?
     *
     * Note that the suffixes for the numbers must be correct: i.e. the "st" in
     * "1st", "nd" in "2nd", "rd" in "3rd", "th" in "4th", etc, must be correct.
     */
    public void printLocation() {
        String location = String.format("Now at %d%s St. and %d%s Ave, facing %s.",
                street, getStreetSuffix(street), avenue, getAvenueSuffix(avenue), direction);
        System.out.println(location);
    }

    private String getStreetSuffix(int street) {
        if (street % 10 == 1 && street % 100 != 11) {
            return "st";
        } else if (street % 10 == 2 && street % 100 != 12) {
            return "nd";
        } else if (street % 10 == 3 && street % 100 != 13) {
            return "rd";
        } else {
            return "th";
        }
    }

    private String getAvenueSuffix(int avenue) {
        if (avenue % 10 == 1) {
            return "st";
        } else if (avenue % 10 == 2) {
            return "nd";
        } else if (avenue % 10 == 3) {
            return "rd";
        } else {
            return "th";
        }
    }

    /**
     * Handles the command, `turn left`.
     * Causes the moped to face the appropriate new cardinal direction.
     * Consumes gas with each turn, and doesn't turn unless there is
     * sufficient gas and it isn't parked, as according to the instructions.
     * This method must not print anything.
     */

    public void turnLeft() {
        if (isParked || gas == 0) {
            return;
        }
        switch (direction) {
            case "north":
                direction = "west";
                break;
            case "west":
                direction = "south";
                break;
            case "south":
                direction = "east";
                break;
            case "east":
                direction = "north";
                break;
        }
    }

    /**
     * Handles the command, `turn right`.
     * Causes the moped to face the appropriate new cardinal direction.
     * Consumes gas with each turn, and doesn't turn unless there is
     * sufficient gas and isn't parked, as according to the instructions.
     * This method must not print anything.
     */
    public void turnRight() {
        if (isParked || gas == 0) {
            return;
        }

        switch (direction) {
            case "north":
                direction = "east";
                break;
            case "east":
                direction = "south";
                break;
            case "south":
                direction = "west";
                break;
            case "west":
                direction = "north";
                break;
        }
    }

    /**
     * Handles the command,`straight on`.
     * Moves the moped one block straight ahead.
     * Consumes gas with each block moved, and doesn't move unless there is
     * sufficient gas and isn't parked, as according to the instructions.
     * This method must not print anything.
     */
    public void goStraight() {
        if (isParked || gas < 5) {
            return;
        }

        switch (direction) {
            case "north":
                if (street == 200) {
                    return;
                }
                street++;
                break;
            case "south":
                if (street == 1) {
                    return;
                }
                street--;
                break;
            case "east":
                if (avenue == 1) {
                    return;
                }
                avenue--;
                break;
            case "west":
                if (avenue == 10) {
                    return;
                }
                avenue++;
                break;
        }
        gas -= 5;
    }

    /**
     * Handles the command,`back up`.
     * Moves the moped one block backwards, but does not change the cardinal
     * direction the moped is facing.
     * Consumes gas with each block moved, and doesn't move unless there is
     * sufficient gas and isn't parked, as according to the instructions.
     * This method must not print anything.
     */
    public void goBackwards() {
        if (isParked || gas < 5) {
            return;
        }

        switch (direction) {
            case "north":
                if (street == 1) {
                    return;
                }
                street--;
                break;
            case "south":
                if (street == 200) {
                    return;
                }
                street++;
                break;
            case "east":
                if (avenue == 10) {
                    return;
                }
                avenue++;
                break;
            case "west":
                if (avenue == 1) {
                    return;
                }
                avenue--;
                break;
        }
        gas -= 5;
    }

    /**
     * Handles the command,`how we doin'?`.
     * This method must not print anything.
     *
     * @return The current gas level, as an integer from 0 to 100.
     */
    public int getGasLevel() {
        return gas; // dummy return statement
    }

    /**
     * Prints the current gas level, by default exactly following the format:
     * The gas tank is currently 85% full.
     *
     * If the moped is out of gas, this method should print exactly following
     * format:
     * We have run out of gas. Bye bye!
     */
    public void printGasLevel() {
        if (gas == 0) {
            System.out.println("We have run out of gas. Bye bye!");
        } else {
            System.out.printf("The gas tank is currently %d%% full.%n", gas);
        }
    }

    /**
     * Handles the command, `fill it up`.
     * This method must not print anything.
     * Fills the gas level to the maximum.
     */
    public void fillGas() {
        gas = 100;
    }

    /**
     * Handles the command, `park`.
     * Prints out the statement "We have parked." and makes the vehicle park.
     */
    public void park() {
        System.out.println("We have parked.");
        isParked = true;
    }

    /**
     * Handles the command, `go to Xi'an Famous Foods`
     * Causes the moped to self-drive, block-by-block, to 8th Ave. and 15th St.
     * Consumes gas with each block, and doesn't move unless there is sufficient
     * gas, as according to the instructions.
     */
    public void goToXianFamousFoods() {
        while (avenue != 8 || street != 15) {
            if (gas < 5) {
                fillGas();
                System.out.println("Filling gas");
            }
            if (avenue > 8) {
                if (getOrientation() != "east") {
                    setOrientation("east");
                    System.out.println("Turning east");
                }
            } else if (avenue < 8) {
                if (getOrientation() != "west") {
                    setOrientation("west");
                    System.out.println("Turning west");
                }
            } else if (street > 15) {
                if (getOrientation() != "south") {
                    setOrientation("south");
                    System.out.println("Turning south");
                }
            } else if (street < 15) {
                if (getOrientation() != "north") {
                    setOrientation("north");
                    System.out.println("Turning north");
                }
            }
            goStraight();
            System.out.println("Going straight");
        }
        System.out.println("Arrived!");
    }

    /**
     * Generates a string, containing a list of all the user commands that the
     * program understands.
     *
     * @return String containing commands that the user can type to control the
     *         moped.
     */
    public String getHelp() {
        String[] help = {
                "turn left",
                "turn right",
                "straight on",
                "back up",
                "how we doin'?",
                "fill it up",
                "park",
                "go to Xi'an Famous Foods",
                "help"
        };
        StringBuilder helpMessage = new StringBuilder();
        for (String command : help) {
            helpMessage.append(command).append("\n");
        }
        return helpMessage.toString();
    }

    /**
     * Sets the current location of the moped.
     *
     * @param location an int array containing the new location at which to place
     *                 the moped, in the order {street, avenue}.
     */
    public void setLocation(int[] location) {
        street = location[0];
        avenue = location[1];
    }

    /**
     * Gets the current location of the moped.
     *
     * @return The current location of the moped, as an int array in the order
     *         {street, avenue}.
     */
    public int[] getLocation() {
        int[] loc = new int[2];
        loc[0] = street;
        loc[1] = avenue;
        return loc;
    }
}
