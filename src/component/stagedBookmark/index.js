import { bookmarkDefault } from '../bookmarkDefault';

export const StagedBookmark = function(bookmarkData) {

  this.link = bookmarkData || JSON.parse(JSON.stringify(bookmarkDefault));

  // index of the bookmark in the list before and after a change
  this.position = { origin: 0, destination: 0 };

  this.type = { new: false, existing: false };

  this.propagate = { display: false, layout: false, theme: false };

};
