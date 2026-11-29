import React, { ReactElement } from 'react';
import ReactDOMServer from 'react-dom/server';
import { PlacedTriangle } from './placed-triangle';
import { DOWN, UP } from './place';
import { normalizeSolution, Solution } from './solution';

export function solutionsHtml(data: Solution[]) {
    const html = ReactDOMServer.renderToStaticMarkup(<SolutionsPage data={data} />);
    const htmlDoc = '<!DOCTYPE html> \n \n' + html;
    return htmlDoc;
}

function SolutionsPage({ data }: { data: Solution[] }) {
    return (
        <html>
            <head>
                <meta charSet="UTF-8" />
                <link rel="stylesheet" href="../grid.css" />
            </head>
            <body>
                <AllSolutions data={data} />
            </body>
        </html>
    );
}

function AllSolutions({ data }: { data: Solution[] }) {
    return (
        <div className="grid">
            <Row normalizedSolution={[]} y={0} key={-5} />
            {data.map((s, i) => (
                <>
                    <SolutionRows data={s} key={i} />
                    <Row normalizedSolution={[]} y={0} key={data.length + i} />
                </>
            ))}
        </div>
    );
}

function SolutionRows({ data, key }: { data: Solution; key: number }) {
    const solution = normalizeSolution(data);
    const numRows = solution[0].place.y + 1;
    const rowNums = [...Array(numRows)].map((_, i) => i).reverse();
    return (
        <>
            {rowNums.map((y, i) => (
                <Row normalizedSolution={solution} y={y} key={key * 10_000 + i}></Row>
            ))}
        </>
    );
}

function Row({ normalizedSolution, y }: { normalizedSolution: Solution; y: number }) {
    const rowData = normalizedSolution.filter((t) => t.place.y === y);
    if (rowData.length === 0) {
        return (
            <div className="row">
                <EmptyTriangle />
            </div>
        );
    }
    return (
        <div className="row">
            {rowData.map((t, i) => (
                <TriangleWithPlaceHolder data={t} prev={rowData[i - 1]} key={i} />
            ))}
        </div>
    );
}

function TriangleWithPlaceHolder({ data, prev }: { data: PlacedTriangle; prev?: PlacedTriangle }) {
    const { x, y, direction } = data.place;

    let placeHolders = 0;
    if (!prev || prev.place.y != y) {
        placeHolders = y + 2 * x + (direction === DOWN ? 1 : 0);
    } else {
        const pp = prev.place;
        const xDiff = x - pp.x;
        placeHolders = direction === pp.direction ? 2 * xDiff - 1 : pp.direction === UP ? 2 * xDiff : 2 * xDiff - 2;
    }

    return (
        <>
            {[...Array(placeHolders)].map((_, i) => (
                <EmptyTriangle key={i} />
            ))}
            <Triangle data={data}></Triangle>
        </>
    );
}

function EmptyTriangle() {
    return <div className="triangle"></div>;
}

function Triangle({ data }: { data: PlacedTriangle }) {
    const className = `triangle ${data.place.direction}`;
    return (
        <div className={className}>
            {data.triangle.map((height, i) => (
                <span className="num" key={i}>
                    {height}
                </span>
            ))}
        </div>
    );
}
