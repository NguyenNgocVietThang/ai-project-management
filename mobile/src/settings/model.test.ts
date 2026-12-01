import { defaults, parsePreferences, readStartupConfig, startupGate } from "./model";

describe("startup gate", () => {
  const config = {maintenance:false, min_supported_version:"1.10.1"};
  it.each([["1.2.9","upgrade"],["1.10.0","upgrade"],["1.10.1","ready"],["2.0.0","ready"]])(
    "checks numeric version %s", (version, result) => {
      expect(startupGate(config, version)).toBe(result);
    }
  );
  it("shows the maintenance message while maintenance is active", () => {
    expect(startupGate({...config, maintenance:true}, "1.0.0")).toBe("maintenance");
  });
  it("limits automatic retry to one request", async () => {
    const unavailable = {isAxiosError:true, response:{status:503}};
    const read = jest.fn().mockRejectedValue(unavailable);
    await expect(readStartupConfig(read, () => true)).rejects.toBe(unavailable);
    expect(read).toHaveBeenCalledTimes(2);
  });
  it.each([{code:"ERR_NETWORK"}, {code:"ECONNABORTED"}, {code:"ETIMEDOUT"}, ...[502,503,504].map(status=>({response:{status}}))])("recovers from a transient failure %j", async error => {
    const read = jest.fn().mockRejectedValueOnce({isAxiosError:true,...error}).mockResolvedValue(config);
    await expect(readStartupConfig(read, () => true)).resolves.toBe(config);
  });
  it.each([new Error("invalid config"), {isAxiosError:true, code:"ERR_CANCELED"}, ...[400,401,404,429,500].map(status=>({isAxiosError:true,response:{status}}))])("preserves permanent failures %j", async error => {
    const read = jest.fn().mockRejectedValue(error);
    await expect(readStartupConfig(read, () => true)).rejects.toBe(error);
    expect(read).toHaveBeenCalledTimes(1);
  });
});

describe("preferences", () => {
  it.each([null, "broken", "null", "[]"])("uses defaults for invalid storage %s", raw => {
    expect(parsePreferences(raw)).toEqual(defaults);
  });
  it("restores each supported preference independently", () => {
    expect(parsePreferences('{"theme":"dark","language":"fr"}')).toEqual({theme:"dark", language:"vi"});
    expect(parsePreferences('{"theme":"light","language":"en"}')).toEqual({theme:"light",language:"en"});
  });
});
