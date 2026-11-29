import { getCorners, Place } from './place';
import { PlacedTriangle, placeTriangle } from './placed-triangle';
import { isEqualTriangle, isTriangleFlat, Rotation, Triangle } from './triangles';
import { mapObject } from './tools';
import { CornerHeights, getCornerHeights, isEqualSolution, Solution } from './solution';
import * as fs from 'fs';
import { normalizeShape, Shape } from './shapes';
import { dataSets } from '../data';
import { solutionsHtml } from './html';

export function findAllSolutions() {
    mapObject(dataSets, (dataSet, setName: string) => {
        console.log(`${setName} dataset ...`);
        console.time(`${setName} dataset`);
        findAllSolutionsForSet(setName, dataSet.triangles, dataSet.shapes);
        console.timeEnd(`${setName} dataset`);
        console.log('');
    });
}

function findAllSolutionsForSet(setName: string, triangles: Triangle[], shapes: { [shape: string]: Shape }) {
    const folderPath = `./solutions/${setName}`;
    const htmlFolderPath = `./html/${setName}`;
    fs.mkdirSync(folderPath, { recursive: true });
    fs.mkdirSync(htmlFolderPath, { recursive: true });
    const normalizedShapes = mapObject(shapes, normalizeShape);

    mapObject(normalizedShapes, (shape, shapeName: string) => {
        console.log(`${shapeName} ...`);
        console.time(shapeName);
        const solutions: Solution[] = [];
        findSolutionsRecursive(shape, triangles, [], solutions);

        const filePath = `${folderPath}/${shapeName}.json`;
        fs.rmSync(filePath, { force: true });
        fs.appendFileSync(filePath, JSON.stringify({ count: solutions.length, solutions }));

        const htmlPath = `${htmlFolderPath}/${shapeName}.html`;
        fs.rmSync(htmlPath, { force: true });
        fs.appendFileSync(htmlPath, solutionsHtml(solutions));

        console.timeEnd(shapeName);
        console.log(shapeName, solutions.length, filePath, htmlPath);
    });
}

function findSolutionsRecursive(
    shape: Place[],
    triangles: Triangle[],
    placedTriangles: PlacedTriangle[],
    solutions: PlacedTriangle[][],
) {
    if (triangles.length === 0 || shape.length === 0) {
        if (!solutions.some((s) => isEqualSolution(s, placedTriangles))) {
            solutions.push(placedTriangles);
        }
    } else {
        const [place, ...remainingShape] = shape;
        const cornerHeights = getCornerHeights(placedTriangles);
        const distinctTriangles = triangles.filter((t, i) => i === triangles.findIndex((tt) => isEqualTriangle(tt, t)));
        for (const triangle of distinctTriangles) {
            for (const rotation of (isTriangleFlat(triangle) ? [0] : [0, 1, 2]) as Rotation[]) {
                const placedTriangle = placeTriangle(place, triangle, rotation);
                if (isValidCombination(cornerHeights, placedTriangle)) {
                    const remainingTriangles = triangles.filter((t) => t !== triangle);
                    findSolutionsRecursive(
                        remainingShape,
                        remainingTriangles,
                        [...placedTriangles, placedTriangle],
                        solutions,
                    );
                }
            }
        }
    }
}

function isValidCombination(cornerHeights: CornerHeights, { place, triangle }: PlacedTriangle) {
    const corners = getCorners(place);
    for (let i = 0; i < 3; i++) {
        const { x, y } = corners[i];
        const height = triangle[i];
        if (cornerHeights[x]?.[y] && cornerHeights[x][y] !== height) {
            return false;
        }
    }
    return true;
}
