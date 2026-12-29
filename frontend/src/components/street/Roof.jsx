const Domes = ({ top, trim }) =>
  [25, 75, 125, 175].map((x) => (
    <path key={x} d={`M${x - 15} ${top}v-4q0-12 15-17 15 5 15 17v4z`} fill={trim} />
  ));

const Gable = ({ top, wall, trim }) => (
  <>
    <path d={`M40 ${top}q8-3 14-12 14-19 46-19t46 19q6 9 14 12z`} fill={wall} />
    <circle cx="100" cy={top - 13} r="7" fill={trim} />
  </>
);

const Steps = ({ top, wall, trim }) => (
  <>
    <path d={`M60 ${top}v-11h18v-9h44v9h18v11z`} fill={wall} />
    <path d={`M58 ${top - 14}h84v4H58zM76 ${top - 23}h48v4H76z`} fill={trim} />
  </>
);

const Flat = () => null;

const SHAPES = [Flat, Gable, Steps, Domes];

export const Roof = ({ shape, top, wall, trim }) => {
  const Shape = SHAPES[shape];
  return (
    <>
      <Shape top={top} wall={wall} trim={trim} />
      <path d={`M-1 ${top - 5}h202v9H-1z`} fill={trim} />
    </>
  );
};
