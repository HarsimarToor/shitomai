/* the home page needs the serpent first, so start fetching it before anything else has loaded */
if (/^#?(home)?$/.test(location.hash)) window.early = { serpent: fetch('m/serpent.json') };
