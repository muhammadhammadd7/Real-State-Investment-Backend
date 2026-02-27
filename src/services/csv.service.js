const { parse } = require("csv-parse");

/**
 * Parse a CSV buffer into an array of objects (first row = headers).
 * @param {Buffer} buffer
 * @returns {Promise<Record<string, string>[]>}
 */
function parseCsv(buffer) {
  return new Promise((resolve, reject) => {
    const rows = [];
    const parser = parse({
      columns: true,
      skip_empty_lines: true,
      trim: true,
    });
    parser.on("readable", function () {
      let row;
      while ((row = parser.read()) !== null) {
        rows.push(row);
      }
    });
    parser.on("error", (err) => {
      reject(err);
    });
    parser.on("end", () => {
      resolve(rows);
    });
    parser.write(buffer);
    parser.end();
  });
}

module.exports = { parseCsv };
