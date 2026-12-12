import type { DescribeImage } from '../schema'

/**
 * Describe Image. Figures are invented but realistic, and each chart has one
 * clear trend or comparison, so the key points can be checked against the data.
 */
export const describeImage: DescribeImage[] = [
  {
    id: 'describe-image-01',
    type: 'describe-image',
    difficulty: 1,
    chart: {
      kind: 'bar',
      title: 'How students travel to campus (percentage of students)',
      data: {
        unit: '%',
        labels: ['Bus', 'Bicycle', 'Car', 'Walking', 'Train'],
        series: [{ name: 'Students', values: [38, 22, 15, 18, 7] }],
      },
    },
    keyPoints: [
      'The bus is the most popular way to travel, used by 38 percent of students.',
      'Cycling is second at 22 percent, followed by walking at 18 percent.',
      'Cars account for 15 percent of journeys.',
      'The train is the least common option at only 7 percent.',
    ],
    modelAnswer:
      'This bar chart shows how students travel to campus. The bus is by far the most popular option, used by 38 percent of students. Cycling comes second at 22 percent, followed closely by walking at 18 percent and the car at 15 percent. The train is the least common choice, at only 7 percent. Overall, most students rely on public buses or travel actively by bicycle or on foot.',
  },
  {
    id: 'describe-image-02',
    type: 'describe-image',
    difficulty: 2,
    chart: {
      kind: 'line',
      title: 'Electricity generated from coal and solar power, 2016–2024 (terawatt hours)',
      data: {
        unit: 'TWh',
        labels: ['2016', '2018', '2020', '2022', '2024'],
        series: [
          { name: 'Coal', values: [120, 108, 90, 72, 55] },
          { name: 'Solar', values: [10, 22, 40, 61, 85] },
        ],
      },
    },
    keyPoints: [
      'Coal generation fell steadily from 120 to 55 terawatt hours.',
      'Solar generation rose sharply from 10 to 85 terawatt hours.',
      'Solar overtook coal between 2022 and 2024.',
      'Overall the country shifted from coal towards solar power.',
    ],
    modelAnswer:
      'The line graph compares electricity generated from coal and solar power between 2016 and 2024. Coal generation fell steadily, from 120 terawatt hours in 2016 to just 55 in 2024. Solar power moved in the opposite direction, rising sharply from only 10 terawatt hours to 85. The two lines crossed between 2022 and 2024, when solar overtook coal. In conclusion, the country shifted clearly from coal towards solar energy over this period.',
  },
  {
    id: 'describe-image-03',
    type: 'describe-image',
    difficulty: 1,
    chart: {
      kind: 'pie',
      title: 'How a typical university student spends a weekday',
      data: {
        slices: [
          { label: 'Sleep', value: 33 },
          { label: 'Study', value: 25 },
          { label: 'Leisure', value: 17 },
          { label: 'Part-time work', value: 13 },
          { label: 'Travel', value: 7 },
          { label: 'Other', value: 5 },
        ],
      },
    },
    keyPoints: [
      'Sleep takes the largest share of the day at 33 percent.',
      'Study is the second largest activity at 25 percent.',
      'Leisure accounts for 17 percent and part-time work 13 percent.',
      'Travel and other activities take the smallest shares, 7 and 5 percent.',
    ],
    modelAnswer:
      'This pie chart shows how a typical university student spends a weekday. Sleep takes the largest share, about a third of the day at 33 percent. Study is the second largest activity at 25 percent. Leisure accounts for 17 percent, while part-time work takes 13 percent. The smallest shares go to travel, at 7 percent, and other activities, at 5 percent. Overall, sleep and study fill more than half of the day.',
  },
  {
    id: 'describe-image-04',
    type: 'describe-image',
    difficulty: 2,
    chart: {
      kind: 'table',
      title: 'Average monthly rent for a one-bedroom flat in four cities',
      data: {
        columns: ['City', '2015', '2025', 'Change'],
        rows: [
          ['Northport', '$900', '$1,500', '+67%'],
          ['Lakeview', '$750', '$1,050', '+40%'],
          ['Hillside', '$1,100', '$1,320', '+20%'],
          ['Riverton', '$600', '$660', '+10%'],
        ],
      },
    },
    keyPoints: [
      'Rents rose in all four cities between 2015 and 2025.',
      'Northport had the largest increase, 67 percent, and is now the most expensive at 1,500 dollars.',
      'Hillside was the most expensive in 2015 at 1,100 dollars but rose by only 20 percent.',
      'Riverton remained the cheapest city, with the smallest rise of 10 percent.',
    ],
    modelAnswer:
      'The table compares average monthly rent for a one-bedroom flat in four cities in 2015 and 2025. Rents rose in every city. Northport saw the largest increase, 67 percent, from 900 to 1,500 dollars, making it the most expensive city. Hillside was the most expensive in 2015, at 1,100 dollars, but rose by only 20 percent. Lakeview increased by 40 percent, while Riverton stayed the cheapest, with the smallest rise of just 10 percent.',
  },
  {
    id: 'describe-image-05',
    type: 'describe-image',
    difficulty: 2,
    chart: {
      kind: 'process',
      title: 'How drinking water is treated',
      data: {
        steps: [
          'Water is taken from a river or reservoir',
          'Large debris is removed by screens',
          'Chemicals make small particles clump together',
          'Clumps settle at the bottom of tanks',
          'Water is filtered through sand and gravel',
          'Chlorine is added to kill bacteria',
        ],
      },
    },
    keyPoints: [
      'The process has six stages and begins with water taken from a river or reservoir.',
      'Screens remove large debris, then chemicals make small particles clump together.',
      'The clumps settle in tanks and the water is filtered through sand and gravel.',
      'Finally chlorine is added to kill bacteria before the water is supplied.',
    ],
    modelAnswer:
      'The diagram shows the six stages in treating drinking water. First, water is taken from a river or reservoir, and screens remove large debris. Next, chemicals are added so that small particles clump together, and these clumps settle at the bottom of tanks. The water is then filtered through layers of sand and gravel. Finally, chlorine is added to kill any remaining bacteria, and the clean water is ready to be supplied to homes.',
  },
  {
    id: 'describe-image-06',
    type: 'describe-image',
    difficulty: 3,
    chart: {
      kind: 'map',
      title: 'Plan of a proposed new campus',
      data: {
        areas: [
          { label: 'Main road', x: 0, y: 0, w: 100, h: 10, tone: 'road' },
          { label: 'Library', x: 5, y: 16, w: 30, h: 28, tone: 'building' },
          { label: 'Lecture halls', x: 40, y: 16, w: 30, h: 28, tone: 'building' },
          { label: 'Car park', x: 75, y: 16, w: 22, h: 28, tone: 'open' },
          { label: 'Central park', x: 25, y: 50, w: 50, h: 22, tone: 'green' },
          { label: 'Lake', x: 5, y: 76, w: 30, h: 20, tone: 'water' },
          { label: 'Student housing', x: 50, y: 78, w: 45, h: 18, tone: 'building' },
        ],
      },
    },
    keyPoints: [
      'A main road runs along the northern edge of the campus.',
      'The library, lecture halls and car park are in a row in the north, close to the road.',
      'A central park sits in the middle of the site.',
      'A lake is in the south-west and student housing is in the south-east.',
    ],
    modelAnswer:
      'This map shows the plan of a proposed new campus. A main road runs along the northern edge, and the academic buildings face it: the library in the north-west, the lecture halls next to it, and a car park in the north-east. A large central park lies in the middle of the site. In the south, there is a lake in the south-west corner, while student housing occupies the south-east. Overall, teaching buildings are near the road and housing is in the quieter south.',
  },
]
