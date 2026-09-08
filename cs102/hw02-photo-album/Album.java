public class Album implements IAlbum {
    /* Circular doubly linked list */
    public String name;
    public int count = 0;
    public Photo current = null;
    private Photo oldest = null;
    private boolean isOpened = false;

    public Album(String name) {
        this.name = name;
    }

    public boolean isEmpty() {
        return count == 0;
    }

    public String getAlbumName() {
        return name;
    };

    public int getCount() {
        return count;
    };

    /**
     * Returns true if the album has the photo passed in. Use the
     * Photo.equals(Photo other) method to determine equality between photos.
     */
    public boolean hasPhoto(Photo photo) {
        if (current == null) {
            return false;
        }
        Photo temp = current;
        while (true) {
            if (temp.equals(photo)) {
                return true;
            }
            temp = temp.getNext();
            if (temp.equals(current)) {
                break;
            }
        }
        return false;
    };

    /**
     * Add a photo to the album. Note that duplicate photos are not allowed.
     * You can use the Photo.equals(Photo other) method to determine if the
     * new photo duplicates any of the photos currently in the list. If a user
     * attempts to add a duplicate photo, do not add the photo, and print an
     * error message "Attempted to add duplicate photo."
     *
     * The new photo should be added such that it is the "previous" photo for
     * the first photo added to the list. (If the first photo has been deleted,
     * then the new photo should be the previous photo for whatever is the
     * oldest photo remaining in the list.)
     */
    public void addPhoto(Photo photo) {
        if (hasPhoto(photo)) {
            System.out.println("Attempted to add duplicate photo.");
            return;
        }
        // Create a new Photo object with the same content
        Photo newPhoto = new Photo(photo.getName(), photo.getPhotoDigest());
        if (current == null) {
            current = oldest = newPhoto;
            current.setPrev(current);
            current.setNext(current);
        } else {
            Photo temp = oldest.getPrev();
            newPhoto.setPrev(temp);
            newPhoto.setNext(oldest);
            temp.setNext(newPhoto);
            oldest.setPrev(newPhoto);
        }
        count++;
    }

    /**
     * Delete a photo from the album. If the photo is not in the album, print
     * an error message "Attempted to delete a photo that is not in the album."
     */
    public void deletePhoto(Photo photo) {
        if (current == null) {
            System.out.println("Attempted to delete a photo that is not in the album.");
            return;
        }

        Photo temp = current;
        boolean found = false;
        while (true) {
            if (temp.equals(photo)) {
                found = true;
                break;
            }
            temp = temp.getNext();
            if (temp.equals(current)) {
                break;
            }
        }

        if (found) {
            if (count == 1) {
                current = oldest = null;
            } else {
                if (current.equals(temp)) {
                    current = current.getNext();
                }
                Photo prev = temp.getPrev();
                Photo next = temp.getNext();
                prev.setNext(next);
                next.setPrev(prev);
                if (oldest.equals(temp)) {
                    oldest = next;
                }
            }
            count--;
        } else {
            System.out.println("Attempted to delete a photo that is not in the album.");
        }
    }

    /**
     * Return true if all photos in the album have been viewed, otherwise return
     * false.
     */
    public boolean allPhotosViewed() {
        if (current == null) {
            return true;
        }
        Photo temp = current;
        while (true) {
            if (!temp.isViewed()) {
                return false;
            }
            temp = temp.getNext();
            if (temp.equals(current)) {
                break;
            }
        }
        return true;
    };

    /**
     * Return true if two albums have the same photos, as determined by the Photo
     * class's equals(Photo other) method. Note that the photos do not need to
     * be in the same order. Both albums should have the same number of photos
     * in order to be considered equal. The names of the two albums do not need
     * to be the same for this definition of equality.
     */
    public boolean equals(IAlbum other) {
        if (count != other.getCount()) {
            return false;
        }
        if (count == 0) {
            return true;
        }
        Photo temp = current;
        while (true) {
            if (!other.hasPhoto(temp)) {
                return false;
            }
            temp = temp.getNext();
            if (temp.equals(current)) {
                break;
            }
        }
        return true;
    }

    /**
     * Print the message "Album [album name] opened." If the album has any photos,
     * whichever photo is the current photo should be marked as viewed (i.e.
     * the Photo object's viewPhoto() method should be called). The viewNextPhoto()
     * and viewPreviousPhoto() methods may only be called when an album is open.
     */
    public void openAlbum() {
        System.out.println(String.format("Album %s opened", name));
        current.viewPhoto();
        isOpened = true;
    };

    /**
     * Print the message "Album [album name] closed."
     */
    public void closeAlbum() {
        System.out.println(String.format("Album %s closed", name));
        isOpened = false;
    };

    /**
     * Move to the next photo. This should set the next photo to be the current
     * photo and call its viewPhoto() method. If the album is closed, print the
     * error message "Tried to view next photo, but album is closed." If the album
     * has no photos, print the error message "Tried to view next photo, but album
     * has no photos."
     *
     */
    public void viewNextPhoto() {
        if (isOpened) {
            if (count == 0) {
                System.out.println("Tried to view next photo, but album has no photos.");
            } else {
                current = current.getNext();
                current.viewPhoto();
            }
        } else {
            System.out.println("Tried to view next photo, but album is closed.");
        }
    };

    /**
     * Move to the previous photo. This should set the previous photo to be the
     * current photo and call its viewPhoto() method. If the album is closed,
     * print the error message "Tried to view previous photo, but album is closed."
     * If the album has no photos, print the error message "Tried to view previous
     * photo, but album has no photos."
     */
    public void viewPreviousPhoto() {
        if (isOpened) {
            if (count == 0) {
                System.out.println("Tried to view previous photo, but album has no photos.");
            } else {
                current = current.getPrev();
                current.viewPhoto();
            }
        } else {
            System.out.println("Tried to view previous photo, but album is closed.");
        }
    };

    public static void main(String[] args) {
        System.out.println("/|\\ /|\\ /|\\ /|\\ /|\\ /|\\");
        System.out.println("\nSample output 1\n");
        System.out.println("Testing Photo class");
        Photo photo1 = new Photo("Sunset", "abc123");
        Photo photo2 = new Photo("Sunrise", "def456");
        photo1.viewPhoto();
        System.out.println("Has photo1 been viewed? " + photo1.isViewed());
        System.out.println("Has photo2 been viewed? " + photo2.isViewed());
        System.out.println("Are photo1 and photo2 equal? " + photo1.equals(photo2));
        Photo photo3 = new Photo("Same sunset photo", "abc123");
        System.out.println("Are photo1 and photo3 equal? " + photo1.equals(photo3));
        System.out.println("\n\\|/ \\|/ \\|/ \\|/ \\|/ \\|/");
    }
}
