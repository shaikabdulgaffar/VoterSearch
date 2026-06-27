// ========================================
// ELEMENTS
// ========================================

const acSelect =
    document.getElementById("acSelect");

const partNoInput =
    document.getElementById("partNoInput");

const serialNoInput =
    document.getElementById("serialNoInput");

const voterIdInput =
    document.getElementById("voterIdInput");

const houseNoInput =
    document.getElementById("houseNoInput");

const nameInput =
    document.getElementById("nameInput");

const relativeNameInput =
    document.getElementById("relativeNameInput");

const searchBtn =
    document.getElementById("searchBtn");

const clearBtn =
    document.getElementById("clearBtn");

const resultsDiv =
    document.getElementById("results");

const statusDiv =
    document.getElementById("status");

const themeToggle =
    document.getElementById("themeToggle");

// ========================================
// DARK MODE
// ========================================

themeToggle.addEventListener(
    "change",
    function(){

        document.body.classList.toggle(
            "dark"
        );
    }
);

// ========================================
// NORMALIZE HOUSE NUMBER
// ========================================

function normalizeHouseNo(str){

    return str
        .toString()
        .toLowerCase()
        .replace(/[\/\-]/g, '');
}

// ========================================
// SEARCH FUNCTION
// ========================================

async function performSearch(){

    try{

        // ==================================
        // GET SELECTED AC
        // ==================================

        const selectedAC =
            acSelect.value;

        if(selectedAC === ""){

            statusDiv.innerHTML =
                "Please select Assembly Constituency";

            return;
        }

        // ==================================
        // INPUT VALUES
        // ==================================

        const partNo =
            partNoInput.value
            .trim()
            .toLowerCase();

        const serialNo =
            serialNoInput.value
            .trim()
            .toLowerCase();

        const voterId =
            voterIdInput.value
            .trim()
            .toLowerCase();

        const houseNo =
            houseNoInput.value
            .trim()
            .toLowerCase();

        const name =
            nameInput.value
            .trim()
            .toLowerCase();

        const relativeName =
            relativeNameInput.value
            .trim()
            .toLowerCase();

        // ==================================
        // EMPTY SEARCH CHECK
        // ==================================

        if(
            partNo === "" &&
            serialNo === "" &&
            voterId === "" &&
            houseNo === "" &&
            name === "" &&
            relativeName === ""
        ){

            statusDiv.innerHTML =
                "Please enter search details";

            return;
        }

        // ==================================
        // LOAD INDEX.JSON
        // ==================================

        statusDiv.innerHTML =
            "Loading constituency data...";

        const response = await fetch(
            `${selectedAC}/index.json`
        );

        if(!response.ok){

            statusDiv.innerHTML =
                "Unable to load constituency data";

            return;
        }

        const acIndex =
            await response.json();

        // ==================================
        // SEARCH START
        // ==================================

        statusDiv.innerHTML =
            "Searching records...";

        let matchedResults = [];

        // ==================================
        // LOOP THROUGH CHUNKS
        // ==================================

        for(const file of acIndex.files){

            const chunkResponse =
                await fetch(
                    `${selectedAC}/${file}`
                );

            if(!chunkResponse.ok){

                continue;
            }

            const data =
                await chunkResponse.json();

            let filtered = data;

            // ==============================
            // PART NO
            // ==============================

            if(partNo !== ""){

                filtered = filtered.filter(
                    voter =>

                    voter["Part No."]
                    ?.toString()
                    .toLowerCase()
                    .includes(partNo)
                );
            }

            // ==============================
            // SERIAL NO
            // ==============================

            if(serialNo !== ""){

                filtered = filtered.filter(
                    voter =>

                    voter["Serial No. in Part"]
                    ?.toString()
                    .toLowerCase()
                    .includes(serialNo)
                );
            }

            // ==============================
            // VOTER ID
            // ==============================

            if(voterId !== ""){

                filtered = filtered.filter(
                    voter =>

                    (
                        voter["EPIC"] ||
                        voter["Voter ID"] ||
                        ""
                    )
                    .toString()
                    .toLowerCase()
                    .includes(voterId)
                );
            }

            // ==============================
            // HOUSE NO
            // ==============================

            if(houseNo !== ""){

                filtered = filtered.filter(
                    voter =>

                    voter["House No."]
                    ?.toString()
                    .toLowerCase()
                    .includes(houseNo)
                );
            }

            // ==============================
            // NAME FUZZY SEARCH
            // ==============================

            if(name !== ""){

                const fuse =
                    new Fuse(
                        filtered,
                        {

                            keys:["Name"],

                            threshold:0.4,

                            ignoreLocation:true,

                            minMatchCharLength:2
                        }
                    );

                const fuseResults =
                    fuse.search(name);

                filtered =
                    fuseResults.map(
                        result => result.item
                    );
            }

            // ==============================
            // RELATIVE NAME FUZZY SEARCH
            // ==============================

            if(relativeName !== ""){

                const fuse =
                    new Fuse(
                        filtered,
                        {

                            keys:["Relative Name"],

                            threshold:0.4,

                            ignoreLocation:true,

                            minMatchCharLength:2
                        }
                    );

                const fuseResults =
                    fuse.search(relativeName);

                filtered =
                    fuseResults.map(
                        result => result.item
                    );
            }

            // ==============================
            // ADD RESULTS
            // ==============================

            matchedResults.push(
                ...filtered
            );
        }

        // ==================================
        // DISPLAY RESULTS
        // ==================================

        displayResults(
            matchedResults
        );

    }catch(error){

        console.error(error);

        statusDiv.innerHTML =
            "Error searching records";
    }
}

// ========================================
// DISPLAY RESULTS
// ========================================

function displayResults(results){

    resultsDiv.innerHTML = "";

    // ==================================
    // NO RESULTS
    // ==================================

    if(results.length === 0){

        statusDiv.innerHTML =
            "No matching records found";

        resultsDiv.innerHTML = `

            <div class="no-data">

                No matching records found

            </div>
        `;

        return;
    }

    // ==================================
    // STATUS
    // ==================================

    statusDiv.innerHTML =
        `Found ${results.length} record(s)`;

    // ==================================
    // TABLE START
    // ==================================

    let tableHTML = `

        <div class="table-container">

            <table>

                <thead>

                    <tr>

                        <th>
                        </th>

                        <th>
                            AC No.
                        </th>

                        <th>
                            Part No.
                        </th>

                        <th>
                            Part Name
                        </th>

                        <th>
                            Serial No.
                        </th>

                        <th>
                            House No.
                        </th>

                        <th>
                            Voter ID
                        </th>

                        <th>
                            Name
                        </th>

                        <th>
                            Relative Name
                        </th>

                        <th>
                            Relation
                        </th>

                        <th>
                            Sex
                        </th>

                        <th>
                            Age
                        </th>

                    </tr>

                </thead>

                <tbody>
    `;

    // ==================================
    // TABLE ROWS
    // ==================================

    results.forEach((voter, index) => {

        tableHTML += `

            <tr>

                <td>
                    ${index + 1}
                </td>

                <td>
                    ${voter["AC No."] || ""}
                </td>

                <td>
                    ${voter["Part No."] || ""}
                </td>

                <td>
                    ${voter["Part Name"] || ""}
                </td>

                <td>
                    ${voter["Serial No. in Part"] || ""}
                </td>

                <td>
                    ${voter["House No."] || ""}
                </td>

                <td>
                    ${voter["EPIC"] || voter["Voter ID"] || ""}
                </td>

                <td>
                    ${voter["Name"] || ""}
                </td>

                <td>
                    ${voter["Relative Name"] || ""}
                </td>

                <td>

                    ${
                        voter["Relation"]
                        ?.toString()
                        .trim()
                        .toUpperCase() === "FATHER"

                        ? "F"

                        : voter["Relation"]
                        ?.toString()
                        .trim()
                        .toUpperCase() === "HUSBAND"

                        ? "H"

                        : voter["Relation"]
                        ?.toString()
                        .trim()
                        .toUpperCase() === "WIFE"

                        ? "W"

                        : voter["Relation"]
                        ?.toString()
                        .trim()
                        .toUpperCase() === "MOTHER"

                        ? "M"

                        : voter["Relation"]
                        ?.toString()
                        .trim()
                        .toUpperCase() === "OTHERS"

                        ? "O"

                        : voter["Relation"] || ""
                    }

                </td>
                <td>
                    ${voter["Sex"] || ""}
                </td>

                <td>
                    ${voter["Age"] || ""}
                </td>

            </tr>
        `;
    });

    // ==================================
    // TABLE END
    // ==================================

    tableHTML += `

                </tbody>

            </table>

        </div>
    `;

    // ==================================
    // SHOW RESULTS
    // ==================================

    resultsDiv.innerHTML =
        tableHTML;
}

// ========================================
// CLEAR SEARCH
// ========================================

function clearSearch(){

    partNoInput.value = "";

    serialNoInput.value = "";

    voterIdInput.value = "";

    houseNoInput.value = "";

    nameInput.value = "";

    relativeNameInput.value = "";

    resultsDiv.innerHTML = "";

    statusDiv.innerHTML = "";
}

// ========================================
// BUTTON EVENTS
// ========================================

searchBtn.addEventListener(
    "click",
    performSearch
);

clearBtn.addEventListener(
    "click",
    clearSearch
);

// ========================================
// ENTER KEY SEARCH
// ========================================

document.addEventListener(
    "keypress",
    function(event){

        if(event.key === "Enter"){

            performSearch();
        }
    }
);