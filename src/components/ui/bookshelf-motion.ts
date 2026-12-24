// Its own file so the bookshelf's dynamic import takes only domMax. Importing
// "motion/react" itself that way would download every export of the library.
export { domMax } from "motion/react";
