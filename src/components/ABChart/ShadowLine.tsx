import React from 'react';
import { Line } from 'recharts';

type ShadowLineProps = { dataKey: string; color: string };

export const ShadowLine: React.FC<ShadowLineProps> = ({ dataKey, color }) => {
  return (
    <>
      <Line
        type="monotone"
        dataKey={dataKey}
        stroke={color}
        strokeWidth={20}
        strokeOpacity={0.1}
        dot={false}
        connectNulls
        activeDot={false}
        legendType="none"
      />
      <Line
        type="monotone"
        dataKey={dataKey}
        stroke={color}
        strokeWidth={1.25}
        dot={false}
        connectNulls
      />
    </>
  );
};

export default ShadowLine;
