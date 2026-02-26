/**
 * Quick test script for SQL Space Odyssey join logic.
 * Self-contained — doesn't import from src (avoids Node ESM extension issues).
 * Run: node test-joins.mjs
 */

// ── Inline the critical data & logic for testing ──

const JOIN_TYPES = { CROSS: 'cross', INNER: 'inner', LEFT: 'left', RIGHT: 'right', FULL: 'full' };

const SCENARIOS = {
    TWO_TABLES: 'two_tables',
    THREE_TABLES: 'three_tables',
    FIVE_TABLES: 'five_tables',
    ECOMMERCE: 'ecommerce',
    UNIVERSITY: 'university',
};

// Minimal datasets for testing join logic
const DATASETS = {
    two_tables: {
        tables: [
            {
                id: 'planets', name: 'Planets', fields: ['id', 'name', 'type', 'diameter_km', 'atmosphere'],
                rows: [
                    { id: 1, name: 'Earth', type: 'Terrestrial', diameter_km: 12742, atmosphere: 'Yes' },
                    { id: 2, name: 'Mars', type: 'Terrestrial', diameter_km: 6779, atmosphere: 'Thin' },
                    { id: 3, name: 'Jupiter', type: 'Gas Giant', diameter_km: 139820, atmosphere: 'Yes' },
                    { id: 4, name: 'Venus', type: 'Terrestrial', diameter_km: 12104, atmosphere: 'Dense' },
                ]
            },
            {
                id: 'moons', name: 'Moons', fields: ['id', 'name', 'planet_id', 'radius_km', 'discovered'],
                rows: [
                    { id: 101, name: 'Luna', planet_id: 1, radius_km: 1737, discovered: 'Ancient' },
                    { id: 102, name: 'Phobos', planet_id: 2, radius_km: 11, discovered: '1877' },
                    { id: 103, name: 'Deimos', planet_id: 2, radius_km: 6, discovered: '1877' },
                    { id: 104, name: 'Europa', planet_id: 3, radius_km: 1560, discovered: '1610' },
                    { id: 105, name: 'Titan', planet_id: null, radius_km: 2575, discovered: '1655' },
                ]
            },
        ],
        joins: [{ leftTable: 'planets', rightTable: 'moons', leftKey: 'id', rightKey: 'planet_id' }],
        sqlTemplate: { from: 'Planets', joins: [{ table: 'Moons', on: 'Planets.id = Moons.planet_id' }] },
    },
    ecommerce: {
        tables: [
            {
                id: 'customers', name: 'Customers', fields: ['id', 'name', 'email', 'city', 'plan'],
                rows: [
                    { id: 1, name: 'Alice', email: 'a@m.com', city: 'NYC', plan: 'Premium' },
                    { id: 2, name: 'Bob', email: 'b@m.com', city: 'London', plan: 'Free' },
                    { id: 3, name: 'Charlie', email: 'c@m.com', city: 'Tokyo', plan: 'Premium' },
                    { id: 4, name: 'Diana', email: 'd@m.com', city: 'Berlin', plan: 'Basic' },
                    { id: 5, name: 'Eve', email: 'e@m.com', city: 'Paris', plan: 'Premium' },
                    { id: 6, name: 'Frank', email: 'f@m.com', city: 'Mumbai', plan: 'Free' },
                    { id: 7, name: 'Grace', email: 'g@m.com', city: 'Sydney', plan: 'Basic' },
                    { id: 8, name: 'Hank', email: 'h@m.com', city: 'Toronto', plan: 'Free' },
                ]
            },
            {
                id: 'orders', name: 'Orders', fields: ['id', 'cust_id', 'product_id', 'amount', 'status'],
                rows: [
                    { id: 1001, cust_id: 1, product_id: 501, amount: 299, status: 'Shipped' },
                    { id: 1002, cust_id: 1, product_id: 503, amount: 49, status: 'Delivered' },
                    { id: 1003, cust_id: 2, product_id: 502, amount: 799, status: 'Processing' },
                    { id: 1004, cust_id: 3, product_id: 501, amount: 299, status: 'Shipped' },
                    { id: 1005, cust_id: 3, product_id: 504, amount: 1299, status: 'Delivered' },
                    { id: 1006, cust_id: 5, product_id: 505, amount: 199, status: 'Cancelled' },
                    { id: 1007, cust_id: 5, product_id: 502, amount: 799, status: 'Shipped' },
                    { id: 1008, cust_id: 6, product_id: 503, amount: 49, status: 'Delivered' },
                    { id: 1009, cust_id: 7, product_id: 506, amount: 89, status: 'Processing' },
                    { id: 1010, cust_id: null, product_id: 501, amount: 299, status: 'Refunded' },
                ]
            },
            {
                id: 'products', name: 'Products', fields: ['id', 'name', 'category', 'price', 'stock'],
                rows: [
                    { id: 501, name: 'Laptop Pro', category: 'Electronics', price: 299, stock: 150 },
                    { id: 502, name: 'Smartphone X', category: 'Electronics', price: 799, stock: 80 },
                    { id: 503, name: 'USB Cable', category: 'Accessories', price: 49, stock: 500 },
                    { id: 504, name: 'Gaming Chair', category: 'Furniture', price: 1299, stock: 25 },
                    { id: 505, name: 'Headphones', category: 'Electronics', price: 199, stock: 200 },
                    { id: 506, name: 'Mouse Pad', category: 'Accessories', price: 89, stock: 300 },
                    { id: 507, name: 'Monitor 4K', category: 'Electronics', price: 599, stock: 45 },
                ]
            },
        ],
        joins: [
            { leftTable: 'customers', rightTable: 'orders', leftKey: 'id', rightKey: 'cust_id' },
            { leftTable: 'orders', rightTable: 'products', leftKey: 'product_id', rightKey: 'id' },
        ],
        sqlTemplate: {
            from: 'Customers', joins: [
                { table: 'Orders', on: 'Customers.id = Orders.cust_id' },
                { table: 'Products', on: 'Orders.product_id = Products.id' },
            ]
        },
    },
    university: {
        tables: [
            {
                id: 'students', name: 'Students', fields: ['id', 'name', 'year', 'gpa', 'dept_id'],
                rows: [
                    { id: 1, name: 'Aarav', year: 3, gpa: 3.8, dept_id: 10 },
                    { id: 2, name: 'Bella', year: 2, gpa: 3.5, dept_id: 20 },
                    { id: 3, name: 'Carlos', year: 4, gpa: 3.9, dept_id: 10 },
                    { id: 4, name: 'Diya', year: 1, gpa: 3.2, dept_id: 30 },
                    { id: 5, name: 'Ethan', year: 3, gpa: 2.9, dept_id: 20 },
                    { id: 6, name: 'Fatima', year: 2, gpa: 3.7, dept_id: 10 },
                    { id: 7, name: 'George', year: 4, gpa: 3.1, dept_id: 40 },
                    { id: 8, name: 'Haruki', year: 1, gpa: 3.6, dept_id: null },
                ]
            },
            {
                id: 'enrollments', name: 'Enrollments', fields: ['id', 'student_id', 'course_id', 'grade', 'semester'],
                rows: [
                    { id: 2001, student_id: 1, course_id: 301, grade: 'A', semester: 'F24' },
                    { id: 2002, student_id: 1, course_id: 302, grade: 'A-', semester: 'F24' },
                    { id: 2003, student_id: 2, course_id: 303, grade: 'B+', semester: 'F24' },
                    { id: 2004, student_id: 3, course_id: 301, grade: 'A', semester: 'S25' },
                    { id: 2005, student_id: 3, course_id: 304, grade: 'A+', semester: 'S25' },
                    { id: 2006, student_id: 4, course_id: 305, grade: 'B', semester: 'F24' },
                    { id: 2007, student_id: 5, course_id: 303, grade: 'C+', semester: 'S25' },
                    { id: 2008, student_id: 6, course_id: 302, grade: 'A-', semester: 'F24' },
                    { id: 2009, student_id: 7, course_id: 306, grade: 'B-', semester: 'S25' },
                ]
            },
            {
                id: 'courses', name: 'Courses', fields: ['id', 'title', 'credits', 'prof_id'],
                rows: [
                    { id: 301, title: 'Data Structures', credits: 4, prof_id: 51 },
                    { id: 302, title: 'Algorithms', credits: 4, prof_id: 51 },
                    { id: 303, title: 'Database Systems', credits: 3, prof_id: 52 },
                    { id: 304, title: 'Machine Learning', credits: 3, prof_id: 53 },
                    { id: 305, title: 'Physics I', credits: 4, prof_id: 54 },
                    { id: 306, title: 'Literature', credits: 3, prof_id: 55 },
                    { id: 307, title: 'Quantum Comp.', credits: 3, prof_id: null },
                ]
            },
            {
                id: 'professors', name: 'Professors', fields: ['id', 'name', 'dept_id', 'tenure'],
                rows: [
                    { id: 51, name: 'Dr. Kumar', dept_id: 10, tenure: 'Yes' },
                    { id: 52, name: 'Dr. Smith', dept_id: 10, tenure: 'Yes' },
                    { id: 53, name: 'Dr. Zhang', dept_id: 20, tenure: 'No' },
                    { id: 54, name: 'Dr. Patel', dept_id: 30, tenure: 'Yes' },
                    { id: 55, name: 'Dr. Johnson', dept_id: 40, tenure: 'No' },
                    { id: 56, name: 'Dr. Lee', dept_id: 50, tenure: 'Yes' },
                ]
            },
            {
                id: 'departments', name: 'Departments', fields: ['id', 'name', 'building', 'budget_M'],
                rows: [
                    { id: 10, name: 'CS', building: 'Tech Hall', budget_M: 5.2 },
                    { id: 20, name: 'DS', building: 'AI Center', budget_M: 3.8 },
                    { id: 30, name: 'Physics', building: 'Science', budget_M: 4.1 },
                    { id: 40, name: 'Humanities', building: 'Arts', budget_M: 2.0 },
                    { id: 50, name: 'Math', building: 'Newton', budget_M: 2.5 },
                ]
            },
        ],
        joins: [
            { leftTable: 'students', rightTable: 'enrollments', leftKey: 'id', rightKey: 'student_id' },
            { leftTable: 'enrollments', rightTable: 'courses', leftKey: 'course_id', rightKey: 'id' },
            { leftTable: 'courses', rightTable: 'professors', leftKey: 'prof_id', rightKey: 'id' },
            { leftTable: 'professors', rightTable: 'departments', leftKey: 'dept_id', rightKey: 'id' },
        ],
        sqlTemplate: {
            from: 'Students', joins: [
                { table: 'Enrollments', on: 'Students.id = Enrollments.student_id' },
                { table: 'Courses', on: 'Enrollments.course_id = Courses.id' },
                { table: 'Professors', on: 'Courses.prof_id = Professors.id' },
                { table: 'Departments', on: 'Professors.dept_id = Departments.id' },
            ]
        },
    },
};

// ── Join Logic (mirrors src/utils.js) ──

function computeJoinResult(joinType, scenario) {
    const dataset = DATASETS[scenario];
    if (!dataset) return { matched: {}, visible: {}, connections: [], resultRows: [] };
    const tables = dataset.tables;
    const joins = dataset.joins;
    const tableMap = {};
    tables.forEach(t => { tableMap[t.id] = t.rows; });

    const pairMatches = joins.map(j => {
        const leftRows = tableMap[j.leftTable] || [];
        const rightRows = tableMap[j.rightTable] || [];
        const pairs = [];
        leftRows.forEach(lr => {
            rightRows.forEach(rr => {
                const lv = lr[j.leftKey]; const rv = rr[j.rightKey];
                if (lv != null && rv != null && lv === rv) {
                    pairs.push({ leftTable: j.leftTable, rightTable: j.rightTable, leftId: lr.id, rightId: rr.id });
                }
            });
        });
        return pairs;
    });
    const connections = pairMatches.flat();
    const matchedSets = {};
    tables.forEach(t => { matchedSets[t.id] = new Set(); });
    connections.forEach(c => { matchedSets[c.leftTable]?.add(c.leftId); matchedSets[c.rightTable]?.add(c.rightId); });

    const visible = {};
    const firstId = tables[0]?.id;
    const lastId = tables[tables.length - 1]?.id;
    tables.forEach(t => {
        const allIds = new Set(t.rows.map(r => r.id));
        const matchIds = matchedSets[t.id];
        switch (joinType) {
            case 'inner': visible[t.id] = matchIds; break;
            case 'left': visible[t.id] = t.id === firstId ? allIds : matchIds; break;
            case 'right': visible[t.id] = t.id === lastId ? allIds : matchIds; break;
            case 'full': case 'cross': default: visible[t.id] = allIds; break;
        }
    });

    // ResultSet for first join pair
    const resultRows = [];
    if (joins.length > 0) {
        const fj = joins[0];
        const lr = tableMap[fj.leftTable] || [];
        const rr = tableMap[fj.rightTable] || [];
        if (joinType === 'inner') {
            lr.forEach(l => { rr.forEach(r => { if (l[fj.leftKey] != null && r[fj.rightKey] != null && l[fj.leftKey] === r[fj.rightKey]) resultRows.push({ left: l, right: r }); }); });
        } else if (joinType === 'left') {
            lr.forEach(l => { const m = rr.filter(r => l[fj.leftKey] != null && r[fj.rightKey] != null && l[fj.leftKey] === r[fj.rightKey]); if (m.length > 0) m.forEach(r => resultRows.push({ left: l, right: r })); else resultRows.push({ left: l, right: null }); });
        } else if (joinType === 'right') {
            rr.forEach(r => { const m = lr.filter(l => l[fj.leftKey] != null && r[fj.rightKey] != null && l[fj.leftKey] === r[fj.rightKey]); if (m.length > 0) m.forEach(l => resultRows.push({ left: l, right: r })); else resultRows.push({ left: null, right: r }); });
        } else if (joinType === 'full') {
            const usedR = new Set();
            lr.forEach(l => { const m = rr.filter(r => l[fj.leftKey] != null && r[fj.rightKey] != null && l[fj.leftKey] === r[fj.rightKey]); if (m.length > 0) m.forEach(r => { resultRows.push({ left: l, right: r }); usedR.add(r.id); }); else resultRows.push({ left: l, right: null }); });
            rr.forEach(r => { if (!usedR.has(r.id)) resultRows.push({ left: null, right: r }); });
        } else { // cross
            let c = 0; for (const l of lr) { for (const r of rr) { if (c >= 8) break; resultRows.push({ left: l, right: r }); c++; } if (c >= 8) break; }
        }
    }

    return { matched: matchedSets, visible, connections, resultRows };
}

function generateSQL(joinType, scenario) {
    const ds = DATASETS[scenario];
    if (!ds) return '';
    const tpl = ds.sqlTemplate;
    const jw = joinType === 'cross' ? 'CROSS JOIN' : `${joinType.toUpperCase()} JOIN`;
    let sql = `SELECT *\nFROM ${tpl.from}`;
    tpl.joins.forEach(j => { sql += joinType === 'cross' ? `\nCROSS JOIN ${j.table}` : `\n${jw} ${j.table}\n  ON ${j.on}`; });
    sql += ';';
    return sql;
}

// ── Tests ──

let passed = 0, failed = 0;
function assert(cond, msg) { if (cond) { passed++; console.log(`  ✅ ${msg}`); } else { failed++; console.log(`  ❌ FAIL: ${msg}`); } }

console.log('\n🧪 SQL Space Odyssey — Join Logic Tests\n');
console.log('═══════════════════════════════════════════\n');

// Test 1: Datasets exist
console.log('📋 Test 1: All scenarios have valid data\n');
['two_tables', 'ecommerce', 'university'].forEach(s => {
    const ds = DATASETS[s];
    assert(ds !== undefined, `"${s}" exists`);
    assert(ds.tables.length >= 2, `  "${s}" has ≥2 tables (${ds.tables.length})`);
    ds.tables.forEach(t => {
        assert(t.rows.length > 0, `    ${t.name} has ${t.rows.length} rows`);
        assert(t.fields.length > 0, `    ${t.name} has ${t.fields.length} fields`);
    });
});

// Test 2: Two-table joins
console.log('\n📋 Test 2: Planets & Moons (2 tables) — join logic\n');

const inner2 = computeJoinResult('inner', 'two_tables');
assert(inner2.visible.planets.size === 3, `INNER: 3 planets visible (not Venus) — got ${inner2.visible.planets.size}`);
assert(inner2.visible.moons.size === 4, `INNER: 4 moons visible (not Titan) — got ${inner2.visible.moons.size}`);
assert(inner2.connections.length === 4, `INNER: 4 connections — got ${inner2.connections.length}`);
assert(inner2.resultRows.length === 4, `INNER: 4 result rows — got ${inner2.resultRows.length}`);

const left2 = computeJoinResult('left', 'two_tables');
assert(left2.visible.planets.size === 4, `LEFT: all 4 planets — got ${left2.visible.planets.size}`);
assert(left2.resultRows.length === 5, `LEFT: 5 result rows (Venus→NULL) — got ${left2.resultRows.length}`);
assert(left2.resultRows.some(r => r.left?.name === 'Venus' && r.right === null), `LEFT: Venus→NULL row exists`);

const right2 = computeJoinResult('right', 'two_tables');
assert(right2.visible.moons.size === 5, `RIGHT: all 5 moons — got ${right2.visible.moons.size}`);
assert(right2.resultRows.length === 5, `RIGHT: 5 result rows (Titan→NULL) — got ${right2.resultRows.length}`);
assert(right2.resultRows.some(r => r.right?.name === 'Titan' && r.left === null), `RIGHT: NULL→Titan row exists`);

const full2 = computeJoinResult('full', 'two_tables');
assert(full2.visible.planets.size === 4, `FULL: all 4 planets — got ${full2.visible.planets.size}`);
assert(full2.visible.moons.size === 5, `FULL: all 5 moons — got ${full2.visible.moons.size}`);
assert(full2.resultRows.length === 6, `FULL: 6 result rows — got ${full2.resultRows.length}`);

const cross2 = computeJoinResult('cross', 'two_tables');
assert(cross2.resultRows.length === 8, `CROSS: 8 result rows (capped) — got ${cross2.resultRows.length}`);

// Test 3: E-Commerce
console.log('\n📋 Test 3: E-Commerce (3 big tables) — join logic\n');

const eInner = computeJoinResult('inner', 'ecommerce');
assert(eInner.visible.customers.size > 0, `INNER: customers visible — ${eInner.visible.customers.size}`);
assert(eInner.visible.orders.size > 0, `INNER: orders visible — ${eInner.visible.orders.size}`);
assert(!eInner.visible.customers.has(4), `INNER: Diana (no orders) excluded`);
assert(!eInner.visible.customers.has(8), `INNER: Hank (no orders) excluded`);

const eLeft = computeJoinResult('left', 'ecommerce');
assert(eLeft.visible.customers.size === 8, `LEFT: all 8 customers — got ${eLeft.visible.customers.size}`);
assert(eLeft.resultRows.some(r => r.left?.name === 'Diana' && r.right === null), `LEFT: Diana→NULL exists`);
assert(eLeft.resultRows.some(r => r.left?.name === 'Hank' && r.right === null), `LEFT: Hank→NULL exists`);

const eRight = computeJoinResult('right', 'ecommerce');
assert(eRight.visible.orders.size === 10, `RIGHT: all 10 orders — got ${eRight.visible.orders.size}`);
assert(eRight.resultRows.some(r => r.right?.id === 1010 && r.left === null), `RIGHT: Order 1010 (null cust)→NULL left`);

// Test 4: University
console.log('\n📋 Test 4: University (5 big tables) — join logic\n');

const uInner = computeJoinResult('inner', 'university');
assert(uInner.visible.students.size > 0, `INNER: students visible — ${uInner.visible.students.size}`);
assert(uInner.connections.length > 0, `INNER: connections — ${uInner.connections.length}`);
assert(!uInner.visible.students.has(8), `INNER: Haruki (no dept) excluded from students`);

const uLeft = computeJoinResult('left', 'university');
assert(uLeft.visible.students.size === 8, `LEFT: all 8 students — got ${uLeft.visible.students.size}`);

const uFull = computeJoinResult('full', 'university');
assert(uFull.visible.departments.size === 5, `FULL: all 5 departments — got ${uFull.visible.departments.size}`);
assert(uFull.visible.students.size === 8, `FULL: all 8 students — got ${uFull.visible.students.size}`);

// Test 5: SQL Generation
console.log('\n📋 Test 5: SQL generation for all scenarios\n');

['two_tables', 'ecommerce', 'university'].forEach(scenario => {
    Object.values(JOIN_TYPES).forEach(jt => {
        const sql = generateSQL(jt, scenario);
        assert(sql.includes('SELECT'), `${scenario}/${jt} has SELECT`);
        assert(sql.includes(';'), `${scenario}/${jt} ends with ;`);
        if (jt !== 'cross') {
            assert(sql.includes('ON'), `${scenario}/${jt} has ON clause`);
        } else {
            assert(sql.includes('CROSS JOIN'), `${scenario}/${jt} has CROSS JOIN`);
        }
    });
});

// Summary
console.log('\n═══════════════════════════════════════════');
console.log(`\n🏁 Results: ${passed} passed, ${failed} failed\n`);
if (failed > 0) process.exit(1);
