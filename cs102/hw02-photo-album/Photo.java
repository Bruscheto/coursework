public class Photo {
    private String name;
    private String photoDigest;
    private Photo prev;
    private Photo next;
    private boolean isViewed;

    public Photo(String name, String photoDigest, Photo next, Photo prev) {
        this.name = name;
        this.photoDigest = photoDigest;
        this.prev = prev;
        this.next = next;
    }

    public Photo(String name, String photoDigest) {
        this(name, photoDigest, null, null);
    }

    public String getName() {
        return name;
    }

    public String getPhotoDigest() {
        return photoDigest;
    }

    public Photo getNext() {
        return next;
    }

    public Photo getPrev() {
        return prev;
    }

    public void setNext(Photo photo) {
        this.next = photo;
    }

    public void setPrev(Photo photo) {
        this.prev = photo;
    }

    public boolean isViewed() {
        return isViewed;
    }

    public void setViewed(boolean value) {
        this.isViewed = value;
    }

    public void viewPhoto() {
        /*
         * Should print a message “Now viewing [photo name].” The Photo instance should
         * also have some way of remembering that it has been viewed.
         */
        this.setViewed(true);
        System.out.println(String.format("Now viewing %s.", this.name));
    }

    public boolean equals(Photo other) {
        /*
         * Should return true if the two photos being compared have the same
         * photoDigest.
         */
        return photoDigest == other.photoDigest;
    }
}
