declare module '*.jsx' {
    const Component: React.ComponentType<any>;
    export default Component;
  }
  
  declare module '*.js' {
    const content: any;
    export default content;
  }
  
  declare module 'locomotive-scroll';