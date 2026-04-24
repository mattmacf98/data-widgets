export interface Margin {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface Size {
  width: number;
  height: number;
}

export const defaultMargin: Margin = {
  top: 20,
  right: 30,
  bottom: 30,
  left: 40,
};

export const defaultSize: Size = {
  width: 920,
  height: 500,
};
