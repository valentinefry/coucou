(() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res, err) => function __init() {
    if (err) throw err[0];
    try {
      return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
    } catch (e) {
      throw err = [e], e;
    }
  };
  var __export = (target, all2) => {
    for (var name in all2)
      __defProp(target, name, { get: all2[name], enumerable: true });
  };

  // node_modules/@capacitor/core/dist/index.js
  var ExceptionCode, CapacitorException, getPlatformId, createCapacitor, initCapacitorGlobal, Capacitor, registerPlugin, WebPlugin, encode, decode, CapacitorCookiesPluginWeb, CapacitorCookies, readBlobAsBase64, normalizeHttpHeaders, buildUrlParams, buildRequestInit, CapacitorHttpPluginWeb, CapacitorHttp, SystemBarsStyle, SystemBarType, SystemBarsPluginWeb, SystemBars;
  var init_dist = __esm({
    "node_modules/@capacitor/core/dist/index.js"() {
      (function(ExceptionCode2) {
        ExceptionCode2["Unimplemented"] = "UNIMPLEMENTED";
        ExceptionCode2["Unavailable"] = "UNAVAILABLE";
      })(ExceptionCode || (ExceptionCode = {}));
      CapacitorException = class extends Error {
        constructor(message, code, data) {
          super(message);
          this.message = message;
          this.code = code;
          this.data = data;
        }
      };
      getPlatformId = (win) => {
        var _a, _b;
        if (win === null || win === void 0 ? void 0 : win.androidBridge) {
          return "android";
        } else if ((_b = (_a = win === null || win === void 0 ? void 0 : win.webkit) === null || _a === void 0 ? void 0 : _a.messageHandlers) === null || _b === void 0 ? void 0 : _b.bridge) {
          return "ios";
        } else {
          return "web";
        }
      };
      createCapacitor = (win) => {
        const capCustomPlatform = win.CapacitorCustomPlatform || null;
        const cap = win.Capacitor || {};
        const Plugins = cap.Plugins = cap.Plugins || {};
        const getPlatform = () => {
          return capCustomPlatform !== null ? capCustomPlatform.name : getPlatformId(win);
        };
        const isNativePlatform = () => getPlatform() !== "web";
        const isPluginAvailable = (pluginName) => {
          const plugin = registeredPlugins.get(pluginName);
          if (plugin === null || plugin === void 0 ? void 0 : plugin.platforms.has(getPlatform())) {
            return true;
          }
          if (getPluginHeader(pluginName)) {
            return true;
          }
          return false;
        };
        const getPluginHeader = (pluginName) => {
          var _a;
          return (_a = cap.PluginHeaders) === null || _a === void 0 ? void 0 : _a.find((h) => h.name === pluginName);
        };
        const handleError = (err) => win.console.error(err);
        const registeredPlugins = /* @__PURE__ */ new Map();
        const registerPlugin2 = (pluginName, jsImplementations = {}) => {
          const registeredPlugin = registeredPlugins.get(pluginName);
          if (registeredPlugin) {
            console.warn(`Capacitor plugin "${pluginName}" already registered. Cannot register plugins twice.`);
            return registeredPlugin.proxy;
          }
          const platform = getPlatform();
          const pluginHeader = getPluginHeader(pluginName);
          let jsImplementation;
          const loadPluginImplementation = async () => {
            if (!jsImplementation && platform in jsImplementations) {
              jsImplementation = typeof jsImplementations[platform] === "function" ? jsImplementation = await jsImplementations[platform]() : jsImplementation = jsImplementations[platform];
            } else if (capCustomPlatform !== null && !jsImplementation && "web" in jsImplementations) {
              jsImplementation = typeof jsImplementations["web"] === "function" ? jsImplementation = await jsImplementations["web"]() : jsImplementation = jsImplementations["web"];
            }
            return jsImplementation;
          };
          const createPluginMethod = (impl, prop) => {
            var _a, _b;
            if (pluginHeader) {
              const methodHeader = pluginHeader === null || pluginHeader === void 0 ? void 0 : pluginHeader.methods.find((m) => prop === m.name);
              if (methodHeader) {
                if (methodHeader.rtype === "promise") {
                  return (options) => cap.nativePromise(pluginName, prop.toString(), options);
                } else {
                  return (options, callback) => cap.nativeCallback(pluginName, prop.toString(), options, callback);
                }
              } else if (impl) {
                return (_a = impl[prop]) === null || _a === void 0 ? void 0 : _a.bind(impl);
              }
            } else if (impl) {
              return (_b = impl[prop]) === null || _b === void 0 ? void 0 : _b.bind(impl);
            } else {
              throw new CapacitorException(`"${pluginName}" plugin is not implemented on ${platform}`, ExceptionCode.Unimplemented);
            }
          };
          const createPluginMethodWrapper = (prop) => {
            let remove;
            const wrapper = (...args) => {
              const p = loadPluginImplementation().then((impl) => {
                const fn = createPluginMethod(impl, prop);
                if (fn) {
                  const p2 = fn(...args);
                  remove = p2 === null || p2 === void 0 ? void 0 : p2.remove;
                  return p2;
                } else {
                  throw new CapacitorException(`"${pluginName}.${prop}()" is not implemented on ${platform}`, ExceptionCode.Unimplemented);
                }
              });
              if (prop === "addListener") {
                p.remove = async () => remove();
              }
              return p;
            };
            wrapper.toString = () => `${prop.toString()}() { [capacitor code] }`;
            Object.defineProperty(wrapper, "name", {
              value: prop,
              writable: false,
              configurable: false
            });
            return wrapper;
          };
          const addListener = createPluginMethodWrapper("addListener");
          const removeListener = createPluginMethodWrapper("removeListener");
          const addListenerNative = (eventName, callback) => {
            const call = addListener({ eventName }, callback).then((callbackId) => callbackId);
            const remove = async () => {
              const callbackId = await call;
              await removeListener({
                eventName,
                callbackId
              });
            };
            const p = new Promise((resolve2) => call.then(() => resolve2({ remove })));
            p.remove = async () => {
              console.warn(`Using addListener() without 'await' is deprecated.`);
              await remove();
            };
            return p;
          };
          const proxy = new Proxy({}, {
            get(_, prop) {
              switch (prop) {
                // https://github.com/facebook/react/issues/20030
                case "$$typeof":
                  return void 0;
                case "toJSON":
                  return () => ({});
                case "addListener":
                  return pluginHeader ? addListenerNative : addListener;
                case "removeListener":
                  return removeListener;
                default:
                  return createPluginMethodWrapper(prop);
              }
            }
          });
          Plugins[pluginName] = proxy;
          registeredPlugins.set(pluginName, {
            name: pluginName,
            proxy,
            platforms: /* @__PURE__ */ new Set([...Object.keys(jsImplementations), ...pluginHeader ? [platform] : []])
          });
          return proxy;
        };
        if (!cap.convertFileSrc) {
          cap.convertFileSrc = (filePath) => filePath;
        }
        cap.getPlatform = getPlatform;
        cap.handleError = handleError;
        cap.isNativePlatform = isNativePlatform;
        cap.isPluginAvailable = isPluginAvailable;
        cap.registerPlugin = registerPlugin2;
        cap.Exception = CapacitorException;
        cap.DEBUG = !!cap.DEBUG;
        cap.isLoggingEnabled = !!cap.isLoggingEnabled;
        return cap;
      };
      initCapacitorGlobal = (win) => win.Capacitor = createCapacitor(win);
      Capacitor = /* @__PURE__ */ initCapacitorGlobal(typeof globalThis !== "undefined" ? globalThis : typeof self !== "undefined" ? self : typeof window !== "undefined" ? window : typeof global !== "undefined" ? global : {});
      registerPlugin = Capacitor.registerPlugin;
      WebPlugin = class {
        constructor() {
          this.listeners = {};
          this.retainedEventArguments = {};
          this.windowListeners = {};
        }
        addListener(eventName, listenerFunc) {
          let firstListener = false;
          const listeners = this.listeners[eventName];
          if (!listeners) {
            this.listeners[eventName] = [];
            firstListener = true;
          }
          this.listeners[eventName].push(listenerFunc);
          const windowListener = this.windowListeners[eventName];
          if (windowListener && !windowListener.registered) {
            this.addWindowListener(windowListener);
          }
          if (firstListener) {
            this.sendRetainedArgumentsForEvent(eventName);
          }
          const remove = async () => this.removeListener(eventName, listenerFunc);
          const p = Promise.resolve({ remove });
          return p;
        }
        async removeAllListeners() {
          this.listeners = {};
          for (const listener in this.windowListeners) {
            this.removeWindowListener(this.windowListeners[listener]);
          }
          this.windowListeners = {};
        }
        notifyListeners(eventName, data, retainUntilConsumed) {
          const listeners = this.listeners[eventName];
          if (!listeners) {
            if (retainUntilConsumed) {
              let args = this.retainedEventArguments[eventName];
              if (!args) {
                args = [];
              }
              args.push(data);
              this.retainedEventArguments[eventName] = args;
            }
            return;
          }
          listeners.forEach((listener) => listener(data));
        }
        hasListeners(eventName) {
          var _a;
          return !!((_a = this.listeners[eventName]) === null || _a === void 0 ? void 0 : _a.length);
        }
        registerWindowListener(windowEventName, pluginEventName) {
          this.windowListeners[pluginEventName] = {
            registered: false,
            windowEventName,
            pluginEventName,
            handler: (event) => {
              this.notifyListeners(pluginEventName, event);
            }
          };
        }
        unimplemented(msg = "not implemented") {
          return new Capacitor.Exception(msg, ExceptionCode.Unimplemented);
        }
        unavailable(msg = "not available") {
          return new Capacitor.Exception(msg, ExceptionCode.Unavailable);
        }
        async removeListener(eventName, listenerFunc) {
          const listeners = this.listeners[eventName];
          if (!listeners) {
            return;
          }
          const index = listeners.indexOf(listenerFunc);
          if (index !== -1) {
            this.listeners[eventName].splice(index, 1);
          }
          if (!this.listeners[eventName].length) {
            this.removeWindowListener(this.windowListeners[eventName]);
          }
        }
        addWindowListener(handle) {
          window.addEventListener(handle.windowEventName, handle.handler);
          handle.registered = true;
        }
        removeWindowListener(handle) {
          if (!handle) {
            return;
          }
          window.removeEventListener(handle.windowEventName, handle.handler);
          handle.registered = false;
        }
        sendRetainedArgumentsForEvent(eventName) {
          const args = this.retainedEventArguments[eventName];
          if (!args) {
            return;
          }
          delete this.retainedEventArguments[eventName];
          args.forEach((arg) => {
            this.notifyListeners(eventName, arg);
          });
        }
      };
      encode = (str) => encodeURIComponent(str).replace(/%(2[346B]|5E|60|7C)/g, decodeURIComponent).replace(/[()]/g, escape);
      decode = (str) => str.replace(/(%[\dA-F]{2})+/gi, decodeURIComponent);
      CapacitorCookiesPluginWeb = class extends WebPlugin {
        async getCookies() {
          const cookies = document.cookie;
          const cookieMap = {};
          cookies.split(";").forEach((cookie) => {
            if (cookie.length <= 0)
              return;
            let [key, value] = cookie.replace(/=/, "CAP_COOKIE").split("CAP_COOKIE");
            key = decode(key).trim();
            value = decode(value).trim();
            cookieMap[key] = value;
          });
          return cookieMap;
        }
        async setCookie(options) {
          try {
            const encodedKey = encode(options.key);
            const encodedValue = encode(options.value);
            const expires = options.expires ? `; expires=${options.expires.replace("expires=", "")}` : "";
            const path = (options.path || "/").replace("path=", "");
            const domain = options.url != null && options.url.length > 0 ? `domain=${options.url}` : "";
            document.cookie = `${encodedKey}=${encodedValue || ""}${expires}; path=${path}; ${domain};`;
          } catch (error) {
            return Promise.reject(error);
          }
        }
        async deleteCookie(options) {
          try {
            document.cookie = `${options.key}=; Max-Age=0`;
          } catch (error) {
            return Promise.reject(error);
          }
        }
        async clearCookies() {
          try {
            const cookies = document.cookie.split(";") || [];
            for (const cookie of cookies) {
              document.cookie = cookie.replace(/^ +/, "").replace(/=.*/, `=;expires=${(/* @__PURE__ */ new Date()).toUTCString()};path=/`);
            }
          } catch (error) {
            return Promise.reject(error);
          }
        }
        async clearAllCookies() {
          try {
            await this.clearCookies();
          } catch (error) {
            return Promise.reject(error);
          }
        }
      };
      CapacitorCookies = registerPlugin("CapacitorCookies", {
        web: () => new CapacitorCookiesPluginWeb()
      });
      readBlobAsBase64 = async (blob) => new Promise((resolve2, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const base64String = reader.result;
          resolve2(base64String.indexOf(",") >= 0 ? base64String.split(",")[1] : base64String);
        };
        reader.onerror = (error) => reject(error);
        reader.readAsDataURL(blob);
      });
      normalizeHttpHeaders = (headers = {}) => {
        const originalKeys = Object.keys(headers);
        const loweredKeys = Object.keys(headers).map((k) => k.toLocaleLowerCase());
        const normalized = loweredKeys.reduce((acc, key, index) => {
          acc[key] = headers[originalKeys[index]];
          return acc;
        }, {});
        return normalized;
      };
      buildUrlParams = (params, shouldEncode = true) => {
        if (!params)
          return null;
        const output = Object.entries(params).reduce((accumulator, entry) => {
          const [key, value] = entry;
          let encodedValue;
          let item;
          if (Array.isArray(value)) {
            item = "";
            value.forEach((str) => {
              encodedValue = shouldEncode ? encodeURIComponent(str) : str;
              item += `${key}=${encodedValue}&`;
            });
            item.slice(0, -1);
          } else {
            encodedValue = shouldEncode ? encodeURIComponent(value) : value;
            item = `${key}=${encodedValue}`;
          }
          return `${accumulator}&${item}`;
        }, "");
        return output.substr(1);
      };
      buildRequestInit = (options, extra = {}) => {
        const output = Object.assign({ method: options.method || "GET", headers: options.headers }, extra);
        const headers = normalizeHttpHeaders(options.headers);
        const type = headers["content-type"] || "";
        if (typeof options.data === "string") {
          output.body = options.data;
        } else if (type.includes("application/x-www-form-urlencoded")) {
          const params = new URLSearchParams();
          for (const [key, value] of Object.entries(options.data || {})) {
            params.set(key, value);
          }
          output.body = params.toString();
        } else if (type.includes("multipart/form-data") || options.data instanceof FormData) {
          const form = new FormData();
          if (options.data instanceof FormData) {
            options.data.forEach((value, key) => {
              form.append(key, value);
            });
          } else {
            for (const key of Object.keys(options.data)) {
              form.append(key, options.data[key]);
            }
          }
          output.body = form;
          const headers2 = new Headers(output.headers);
          headers2.delete("content-type");
          output.headers = headers2;
        } else if (type.includes("application/json") || typeof options.data === "object") {
          output.body = JSON.stringify(options.data);
        }
        return output;
      };
      CapacitorHttpPluginWeb = class extends WebPlugin {
        /**
         * Perform an Http request given a set of options
         * @param options Options to build the HTTP request
         */
        async request(options) {
          const requestInit = buildRequestInit(options, options.webFetchExtra);
          const urlParams = buildUrlParams(options.params, options.shouldEncodeUrlParams);
          const url = urlParams ? `${options.url}?${urlParams}` : options.url;
          const response = await fetch(url, requestInit);
          const contentType = response.headers.get("content-type") || "";
          let { responseType = "text" } = response.ok ? options : {};
          if (contentType.includes("application/json")) {
            responseType = "json";
          }
          let data;
          let blob;
          switch (responseType) {
            case "arraybuffer":
            case "blob":
              blob = await response.blob();
              data = await readBlobAsBase64(blob);
              break;
            case "json":
              data = await response.json();
              break;
            case "document":
            case "text":
            default:
              data = await response.text();
          }
          const headers = {};
          response.headers.forEach((value, key) => {
            headers[key] = value;
          });
          return {
            data,
            headers,
            status: response.status,
            url: response.url
          };
        }
        /**
         * Perform an Http GET request given a set of options
         * @param options Options to build the HTTP request
         */
        async get(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "GET" }));
        }
        /**
         * Perform an Http POST request given a set of options
         * @param options Options to build the HTTP request
         */
        async post(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "POST" }));
        }
        /**
         * Perform an Http PUT request given a set of options
         * @param options Options to build the HTTP request
         */
        async put(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "PUT" }));
        }
        /**
         * Perform an Http PATCH request given a set of options
         * @param options Options to build the HTTP request
         */
        async patch(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "PATCH" }));
        }
        /**
         * Perform an Http DELETE request given a set of options
         * @param options Options to build the HTTP request
         */
        async delete(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "DELETE" }));
        }
      };
      CapacitorHttp = registerPlugin("CapacitorHttp", {
        web: () => new CapacitorHttpPluginWeb()
      });
      (function(SystemBarsStyle2) {
        SystemBarsStyle2["Dark"] = "DARK";
        SystemBarsStyle2["Light"] = "LIGHT";
        SystemBarsStyle2["Default"] = "DEFAULT";
      })(SystemBarsStyle || (SystemBarsStyle = {}));
      (function(SystemBarType2) {
        SystemBarType2["StatusBar"] = "StatusBar";
        SystemBarType2["NavigationBar"] = "NavigationBar";
      })(SystemBarType || (SystemBarType = {}));
      SystemBarsPluginWeb = class extends WebPlugin {
        async setStyle() {
          this.unavailable("not available for web");
        }
        async getStyle() {
          throw this.unavailable("not available for web");
        }
        async setAnimation() {
          this.unavailable("not available for web");
        }
        async show() {
          this.unavailable("not available for web");
        }
        async hide() {
          this.unavailable("not available for web");
        }
      };
      SystemBars = registerPlugin("SystemBars", {
        web: () => new SystemBarsPluginWeb()
      });
    }
  });

  // node_modules/@capacitor/filesystem/dist/esm/definitions.js
  var Directory, Encoding;
  var init_definitions = __esm({
    "node_modules/@capacitor/filesystem/dist/esm/definitions.js"() {
      (function(Directory2) {
        Directory2["Documents"] = "DOCUMENTS";
        Directory2["Data"] = "DATA";
        Directory2["Library"] = "LIBRARY";
        Directory2["Cache"] = "CACHE";
        Directory2["External"] = "EXTERNAL";
        Directory2["ExternalStorage"] = "EXTERNAL_STORAGE";
        Directory2["ExternalCache"] = "EXTERNAL_CACHE";
        Directory2["LibraryNoCloud"] = "LIBRARY_NO_CLOUD";
        Directory2["Temporary"] = "TEMPORARY";
      })(Directory || (Directory = {}));
      (function(Encoding2) {
        Encoding2["UTF8"] = "utf8";
        Encoding2["ASCII"] = "ascii";
        Encoding2["UTF16"] = "utf16";
      })(Encoding || (Encoding = {}));
    }
  });

  // node_modules/@capacitor/filesystem/dist/esm/web.js
  var web_exports = {};
  __export(web_exports, {
    FilesystemWeb: () => FilesystemWeb
  });
  function resolve(path) {
    const posix = path.split("/").filter((item) => item !== ".");
    const newPosix = [];
    posix.forEach((item) => {
      if (item === ".." && newPosix.length > 0 && newPosix[newPosix.length - 1] !== "..") {
        newPosix.pop();
      } else {
        newPosix.push(item);
      }
    });
    return newPosix.join("/");
  }
  function isPathParent(parent, children) {
    parent = resolve(parent);
    children = resolve(children);
    const pathsA = parent.split("/");
    const pathsB = children.split("/");
    return parent !== children && pathsA.every((value, index) => value === pathsB[index]);
  }
  var FilesystemWeb;
  var init_web = __esm({
    "node_modules/@capacitor/filesystem/dist/esm/web.js"() {
      init_dist();
      init_definitions();
      FilesystemWeb = class _FilesystemWeb extends WebPlugin {
        constructor() {
          super(...arguments);
          this.DB_VERSION = 1;
          this.DB_NAME = "Disc";
          this._writeCmds = ["add", "put", "delete"];
          this.downloadFile = async (options) => {
            var _a, _b;
            const requestInit = buildRequestInit(options, options.webFetchExtra);
            const response = await fetch(options.url, requestInit);
            let blob;
            if (!options.progress)
              blob = await response.blob();
            else if (!(response === null || response === void 0 ? void 0 : response.body))
              blob = new Blob();
            else {
              const reader = response.body.getReader();
              let bytes = 0;
              const chunks = [];
              const contentType = response.headers.get("content-type");
              const contentLength = parseInt(response.headers.get("content-length") || "0", 10);
              while (true) {
                const { done, value } = await reader.read();
                if (done)
                  break;
                chunks.push(value);
                bytes += (value === null || value === void 0 ? void 0 : value.length) || 0;
                const status = {
                  url: options.url,
                  bytes,
                  contentLength
                };
                this.notifyListeners("progress", status);
              }
              const allChunks = new Uint8Array(bytes);
              let position = 0;
              for (const chunk of chunks) {
                if (typeof chunk === "undefined")
                  continue;
                allChunks.set(chunk, position);
                position += chunk.length;
              }
              blob = new Blob([allChunks.buffer], { type: contentType || void 0 });
            }
            const result = await this.writeFile({
              path: options.path,
              directory: (_a = options.directory) !== null && _a !== void 0 ? _a : void 0,
              recursive: (_b = options.recursive) !== null && _b !== void 0 ? _b : false,
              data: blob
            });
            return { path: result.uri, blob };
          };
        }
        readFileInChunks(_options, _callback) {
          throw this.unavailable("Method not implemented.");
        }
        async initDb() {
          if (this._db !== void 0) {
            return this._db;
          }
          if (!("indexedDB" in window)) {
            throw this.unavailable("This browser doesn't support IndexedDB");
          }
          return new Promise((resolve2, reject) => {
            const request = indexedDB.open(this.DB_NAME, this.DB_VERSION);
            request.onupgradeneeded = _FilesystemWeb.doUpgrade;
            request.onsuccess = () => {
              this._db = request.result;
              resolve2(request.result);
            };
            request.onerror = () => reject(request.error);
            request.onblocked = () => {
              console.warn("db blocked");
            };
          });
        }
        static doUpgrade(event) {
          const eventTarget = event.target;
          const db = eventTarget.result;
          switch (event.oldVersion) {
            case 0:
            case 1:
            default: {
              if (db.objectStoreNames.contains("FileStorage")) {
                db.deleteObjectStore("FileStorage");
              }
              const store = db.createObjectStore("FileStorage", { keyPath: "path" });
              store.createIndex("by_folder", "folder");
            }
          }
        }
        async dbRequest(cmd, args) {
          const readFlag = this._writeCmds.indexOf(cmd) !== -1 ? "readwrite" : "readonly";
          return this.initDb().then((conn) => {
            return new Promise((resolve2, reject) => {
              const tx = conn.transaction(["FileStorage"], readFlag);
              const store = tx.objectStore("FileStorage");
              const req = store[cmd](...args);
              req.onsuccess = () => resolve2(req.result);
              req.onerror = () => reject(req.error);
            });
          });
        }
        async dbIndexRequest(indexName, cmd, args) {
          const readFlag = this._writeCmds.indexOf(cmd) !== -1 ? "readwrite" : "readonly";
          return this.initDb().then((conn) => {
            return new Promise((resolve2, reject) => {
              const tx = conn.transaction(["FileStorage"], readFlag);
              const store = tx.objectStore("FileStorage");
              const index = store.index(indexName);
              const req = index[cmd](...args);
              req.onsuccess = () => resolve2(req.result);
              req.onerror = () => reject(req.error);
            });
          });
        }
        getPath(directory2, uriPath) {
          const cleanedUriPath = uriPath !== void 0 ? uriPath.replace(/^[/]+|[/]+$/g, "") : "";
          let fsPath = "";
          if (directory2 !== void 0)
            fsPath += "/" + directory2;
          if (uriPath !== "")
            fsPath += "/" + cleanedUriPath;
          return fsPath;
        }
        async clear() {
          const conn = await this.initDb();
          const tx = conn.transaction(["FileStorage"], "readwrite");
          const store = tx.objectStore("FileStorage");
          store.clear();
        }
        /**
         * Read a file from disk
         * @param options options for the file read
         * @return a promise that resolves with the read file data result
         */
        async readFile(options) {
          const path = this.getPath(options.directory, options.path);
          const entry = await this.dbRequest("get", [path]);
          if (entry === void 0)
            throw Error("File does not exist.");
          return { data: entry.content ? entry.content : "" };
        }
        /**
         * Write a file to disk in the specified location on device
         * @param options options for the file write
         * @return a promise that resolves with the file write result
         */
        async writeFile(options) {
          const path = this.getPath(options.directory, options.path);
          let data = options.data;
          const encoding = options.encoding;
          const doRecursive = options.recursive;
          const occupiedEntry = await this.dbRequest("get", [path]);
          if (occupiedEntry && occupiedEntry.type === "directory")
            throw Error("The supplied path is a directory.");
          const parentPath = path.substr(0, path.lastIndexOf("/"));
          const parentEntry = await this.dbRequest("get", [parentPath]);
          if (parentEntry === void 0) {
            const subDirIndex = parentPath.indexOf("/", 1);
            if (subDirIndex !== -1) {
              const parentArgPath = parentPath.substr(subDirIndex);
              await this.mkdir({
                path: parentArgPath,
                directory: options.directory,
                recursive: doRecursive
              });
            }
          }
          if (!encoding && !(data instanceof Blob)) {
            data = data.indexOf(",") >= 0 ? data.split(",")[1] : data;
            if (!this.isBase64String(data))
              throw Error("The supplied data is not valid base64 content.");
          }
          const now = Date.now();
          const pathObj = {
            path,
            folder: parentPath,
            type: "file",
            size: data instanceof Blob ? data.size : data.length,
            ctime: now,
            mtime: now,
            content: data
          };
          await this.dbRequest("put", [pathObj]);
          return {
            uri: pathObj.path
          };
        }
        /**
         * Append to a file on disk in the specified location on device
         * @param options options for the file append
         * @return a promise that resolves with the file write result
         */
        async appendFile(options) {
          const path = this.getPath(options.directory, options.path);
          let data = options.data;
          const encoding = options.encoding;
          const parentPath = path.substr(0, path.lastIndexOf("/"));
          const now = Date.now();
          let ctime = now;
          const occupiedEntry = await this.dbRequest("get", [path]);
          if (occupiedEntry && occupiedEntry.type === "directory")
            throw Error("The supplied path is a directory.");
          const parentEntry = await this.dbRequest("get", [parentPath]);
          if (parentEntry === void 0) {
            const subDirIndex = parentPath.indexOf("/", 1);
            if (subDirIndex !== -1) {
              const parentArgPath = parentPath.substr(subDirIndex);
              await this.mkdir({
                path: parentArgPath,
                directory: options.directory,
                recursive: true
              });
            }
          }
          if (!encoding && !this.isBase64String(data))
            throw Error("The supplied data is not valid base64 content.");
          if (occupiedEntry !== void 0) {
            if (occupiedEntry.content instanceof Blob) {
              throw Error("The occupied entry contains a Blob object which cannot be appended to.");
            }
            if (occupiedEntry.content !== void 0 && !encoding) {
              data = btoa(atob(occupiedEntry.content) + atob(data));
            } else {
              data = occupiedEntry.content + data;
            }
            ctime = occupiedEntry.ctime;
          }
          const pathObj = {
            path,
            folder: parentPath,
            type: "file",
            size: data.length,
            ctime,
            mtime: now,
            content: data
          };
          await this.dbRequest("put", [pathObj]);
        }
        /**
         * Delete a file from disk
         * @param options options for the file delete
         * @return a promise that resolves with the deleted file data result
         */
        async deleteFile(options) {
          const path = this.getPath(options.directory, options.path);
          const entry = await this.dbRequest("get", [path]);
          if (entry === void 0)
            throw Error("File does not exist.");
          const entries = await this.dbIndexRequest("by_folder", "getAllKeys", [IDBKeyRange.only(path)]);
          if (entries.length !== 0)
            throw Error("Folder is not empty.");
          await this.dbRequest("delete", [path]);
        }
        /**
         * Create a directory.
         * @param options options for the mkdir
         * @return a promise that resolves with the mkdir result
         */
        async mkdir(options) {
          const path = this.getPath(options.directory, options.path);
          const doRecursive = options.recursive;
          const parentPath = path.substr(0, path.lastIndexOf("/"));
          const depth = (path.match(/\//g) || []).length;
          const parentEntry = await this.dbRequest("get", [parentPath]);
          const occupiedEntry = await this.dbRequest("get", [path]);
          if (depth === 1)
            throw Error("Cannot create Root directory");
          if (occupiedEntry !== void 0)
            throw Error("Current directory does already exist.");
          if (!doRecursive && depth !== 2 && parentEntry === void 0)
            throw Error("Parent directory must exist");
          if (doRecursive && depth !== 2 && parentEntry === void 0) {
            const parentArgPath = parentPath.substr(parentPath.indexOf("/", 1));
            await this.mkdir({
              path: parentArgPath,
              directory: options.directory,
              recursive: doRecursive
            });
          }
          const now = Date.now();
          const pathObj = {
            path,
            folder: parentPath,
            type: "directory",
            size: 0,
            ctime: now,
            mtime: now
          };
          await this.dbRequest("put", [pathObj]);
        }
        /**
         * Remove a directory
         * @param options the options for the directory remove
         */
        async rmdir(options) {
          const { path, directory: directory2, recursive } = options;
          const fullPath = this.getPath(directory2, path);
          const entry = await this.dbRequest("get", [fullPath]);
          if (entry === void 0)
            throw Error("Folder does not exist.");
          if (entry.type !== "directory")
            throw Error("Requested path is not a directory");
          const readDirResult = await this.readdir({ path, directory: directory2 });
          if (readDirResult.files.length !== 0 && !recursive)
            throw Error("Folder is not empty");
          for (const entry2 of readDirResult.files) {
            const entryPath = `${path}/${entry2.name}`;
            const entryObj = await this.stat({ path: entryPath, directory: directory2 });
            if (entryObj.type === "file") {
              await this.deleteFile({ path: entryPath, directory: directory2 });
            } else {
              await this.rmdir({ path: entryPath, directory: directory2, recursive });
            }
          }
          await this.dbRequest("delete", [fullPath]);
        }
        /**
         * Return a list of files from the directory (not recursive)
         * @param options the options for the readdir operation
         * @return a promise that resolves with the readdir directory listing result
         */
        async readdir(options) {
          const path = this.getPath(options.directory, options.path);
          const entry = await this.dbRequest("get", [path]);
          if (options.path !== "" && entry === void 0)
            throw Error("Folder does not exist.");
          const entries = await this.dbIndexRequest("by_folder", "getAllKeys", [IDBKeyRange.only(path)]);
          const files = await Promise.all(entries.map(async (e) => {
            let subEntry = await this.dbRequest("get", [e]);
            if (subEntry === void 0) {
              subEntry = await this.dbRequest("get", [e + "/"]);
            }
            return {
              name: e.substring(path.length + 1),
              type: subEntry.type,
              size: subEntry.size,
              ctime: subEntry.ctime,
              mtime: subEntry.mtime,
              uri: subEntry.path
            };
          }));
          return { files };
        }
        /**
         * Return full File URI for a path and directory
         * @param options the options for the stat operation
         * @return a promise that resolves with the file stat result
         */
        async getUri(options) {
          const path = this.getPath(options.directory, options.path);
          let entry = await this.dbRequest("get", [path]);
          if (entry === void 0) {
            entry = await this.dbRequest("get", [path + "/"]);
          }
          return {
            uri: (entry === null || entry === void 0 ? void 0 : entry.path) || path
          };
        }
        /**
         * Return data about a file
         * @param options the options for the stat operation
         * @return a promise that resolves with the file stat result
         */
        async stat(options) {
          const path = this.getPath(options.directory, options.path);
          let entry = await this.dbRequest("get", [path]);
          if (entry === void 0) {
            entry = await this.dbRequest("get", [path + "/"]);
          }
          if (entry === void 0)
            throw Error("Entry does not exist.");
          return {
            name: entry.path.substring(path.length + 1),
            type: entry.type,
            size: entry.size,
            ctime: entry.ctime,
            mtime: entry.mtime,
            uri: entry.path
          };
        }
        /**
         * Rename a file or directory
         * @param options the options for the rename operation
         * @return a promise that resolves with the rename result
         */
        async rename(options) {
          await this._copy(options, true);
          return;
        }
        /**
         * Copy a file or directory
         * @param options the options for the copy operation
         * @return a promise that resolves with the copy result
         */
        async copy(options) {
          return this._copy(options, false);
        }
        async requestPermissions() {
          return { publicStorage: "granted" };
        }
        async checkPermissions() {
          return { publicStorage: "granted" };
        }
        /**
         * Function that can perform a copy or a rename
         * @param options the options for the rename operation
         * @param doRename whether to perform a rename or copy operation
         * @return a promise that resolves with the result
         */
        async _copy(options, doRename = false) {
          let { toDirectory } = options;
          const { to, from, directory: fromDirectory } = options;
          if (!to || !from) {
            throw Error("Both to and from must be provided");
          }
          if (!toDirectory) {
            toDirectory = fromDirectory;
          }
          const fromPath = this.getPath(fromDirectory, from);
          const toPath = this.getPath(toDirectory, to);
          if (fromPath === toPath) {
            return {
              uri: toPath
            };
          }
          if (isPathParent(fromPath, toPath)) {
            throw Error("To path cannot contain the from path");
          }
          let toObj;
          try {
            toObj = await this.stat({
              path: to,
              directory: toDirectory
            });
          } catch (_a) {
            const toPathComponents = to.split("/");
            toPathComponents.pop();
            const toPath2 = toPathComponents.join("/");
            if (toPathComponents.length > 0) {
              const toParentDirectory = await this.stat({
                path: toPath2,
                directory: toDirectory
              });
              if (toParentDirectory.type !== "directory") {
                throw new Error("Parent directory of the to path is a file");
              }
            }
          }
          if (toObj && toObj.type === "directory") {
            throw new Error("Cannot overwrite a directory with a file");
          }
          const fromObj = await this.stat({
            path: from,
            directory: fromDirectory
          });
          const updateTime = async (path, ctime2, mtime) => {
            const fullPath = this.getPath(toDirectory, path);
            const entry = await this.dbRequest("get", [fullPath]);
            entry.ctime = ctime2;
            entry.mtime = mtime;
            await this.dbRequest("put", [entry]);
          };
          const ctime = fromObj.ctime ? fromObj.ctime : Date.now();
          switch (fromObj.type) {
            // The "from" object is a file
            case "file": {
              const file2 = await this.readFile({
                path: from,
                directory: fromDirectory
              });
              if (doRename) {
                await this.deleteFile({
                  path: from,
                  directory: fromDirectory
                });
              }
              let encoding;
              if (!(file2.data instanceof Blob) && !this.isBase64String(file2.data)) {
                encoding = Encoding.UTF8;
              }
              const writeResult = await this.writeFile({
                path: to,
                directory: toDirectory,
                data: file2.data,
                encoding
              });
              if (doRename) {
                await updateTime(to, ctime, fromObj.mtime);
              }
              return writeResult;
            }
            case "directory": {
              if (toObj) {
                throw Error("Cannot move a directory over an existing object");
              }
              try {
                await this.mkdir({
                  path: to,
                  directory: toDirectory,
                  recursive: false
                });
                if (doRename) {
                  await updateTime(to, ctime, fromObj.mtime);
                }
              } catch (_b) {
              }
              const contents = (await this.readdir({
                path: from,
                directory: fromDirectory
              })).files;
              for (const filename of contents) {
                await this._copy({
                  from: `${from}/${filename.name}`,
                  to: `${to}/${filename.name}`,
                  directory: fromDirectory,
                  toDirectory
                }, doRename);
              }
              if (doRename) {
                await this.rmdir({
                  path: from,
                  directory: fromDirectory
                });
              }
            }
          }
          return {
            uri: toPath
          };
        }
        isBase64String(str) {
          try {
            return btoa(atob(str)) == str;
          } catch (_a) {
            return false;
          }
        }
      };
      FilesystemWeb._debug = true;
    }
  });

  // node_modules/@capacitor/app/dist/esm/web.js
  var web_exports2 = {};
  __export(web_exports2, {
    AppWeb: () => AppWeb
  });
  var AppWeb;
  var init_web2 = __esm({
    "node_modules/@capacitor/app/dist/esm/web.js"() {
      init_dist();
      AppWeb = class extends WebPlugin {
        constructor() {
          super();
          this.handleVisibilityChange = () => {
            const data = {
              isActive: document.hidden !== true
            };
            this.notifyListeners("appStateChange", data);
            if (document.hidden) {
              this.notifyListeners("pause", null);
            } else {
              this.notifyListeners("resume", null);
            }
          };
          document.addEventListener("visibilitychange", this.handleVisibilityChange, false);
        }
        exitApp() {
          throw this.unimplemented("Not implemented on web.");
        }
        async getInfo() {
          throw this.unimplemented("Not implemented on web.");
        }
        async getLaunchUrl() {
          return { url: "" };
        }
        async getState() {
          return { isActive: document.hidden !== true };
        }
        async minimizeApp() {
          throw this.unimplemented("Not implemented on web.");
        }
        async toggleBackButtonHandler() {
          throw this.unimplemented("Not implemented on web.");
        }
        async toggleEdgeGestureHandler() {
          throw this.unimplemented("Not implemented on web.");
        }
        async getAppLanguage() {
          return {
            value: navigator.language.split("-")[0].toLowerCase()
          };
        }
      };
    }
  });

  // node_modules/@capacitor/haptics/dist/esm/definitions.js
  var ImpactStyle, NotificationType;
  var init_definitions2 = __esm({
    "node_modules/@capacitor/haptics/dist/esm/definitions.js"() {
      (function(ImpactStyle2) {
        ImpactStyle2["Heavy"] = "HEAVY";
        ImpactStyle2["Medium"] = "MEDIUM";
        ImpactStyle2["Light"] = "LIGHT";
      })(ImpactStyle || (ImpactStyle = {}));
      (function(NotificationType2) {
        NotificationType2["Success"] = "SUCCESS";
        NotificationType2["Warning"] = "WARNING";
        NotificationType2["Error"] = "ERROR";
      })(NotificationType || (NotificationType = {}));
    }
  });

  // node_modules/@capacitor/haptics/dist/esm/web.js
  var web_exports3 = {};
  __export(web_exports3, {
    HapticsWeb: () => HapticsWeb
  });
  var HapticsWeb;
  var init_web3 = __esm({
    "node_modules/@capacitor/haptics/dist/esm/web.js"() {
      init_dist();
      init_definitions2();
      HapticsWeb = class extends WebPlugin {
        constructor() {
          super(...arguments);
          this.selectionStarted = false;
        }
        async impact(options) {
          const pattern = this.patternForImpact(options === null || options === void 0 ? void 0 : options.style);
          this.vibrateWithPattern(pattern);
        }
        async notification(options) {
          const pattern = this.patternForNotification(options === null || options === void 0 ? void 0 : options.type);
          this.vibrateWithPattern(pattern);
        }
        async vibrate(options) {
          const duration = (options === null || options === void 0 ? void 0 : options.duration) || 300;
          this.vibrateWithPattern([duration]);
        }
        async selectionStart() {
          this.selectionStarted = true;
        }
        async selectionChanged() {
          if (this.selectionStarted) {
            this.vibrateWithPattern([70]);
          }
        }
        async selectionEnd() {
          this.selectionStarted = false;
        }
        patternForImpact(style = ImpactStyle.Heavy) {
          if (style === ImpactStyle.Medium) {
            return [43];
          } else if (style === ImpactStyle.Light) {
            return [20];
          }
          return [61];
        }
        patternForNotification(type = NotificationType.Success) {
          if (type === NotificationType.Warning) {
            return [30, 40, 30, 50, 60];
          } else if (type === NotificationType.Error) {
            return [27, 45, 50];
          }
          return [35, 65, 21];
        }
        vibrateWithPattern(pattern) {
          if (navigator.vibrate) {
            navigator.vibrate(pattern);
          } else {
            throw this.unavailable("Browser does not support the vibrate API");
          }
        }
      };
    }
  });

  // node_modules/@capacitor/local-notifications/dist/esm/web.js
  var web_exports4 = {};
  __export(web_exports4, {
    LocalNotificationsWeb: () => LocalNotificationsWeb
  });
  var LocalNotificationsWeb;
  var init_web4 = __esm({
    "node_modules/@capacitor/local-notifications/dist/esm/web.js"() {
      init_dist();
      LocalNotificationsWeb = class extends WebPlugin {
        constructor() {
          super(...arguments);
          this.pending = [];
          this.deliveredNotifications = [];
          this.hasNotificationSupport = () => {
            if (!("Notification" in window) || !Notification.requestPermission) {
              return false;
            }
            if (Notification.permission !== "granted") {
              try {
                new Notification("");
              } catch (e) {
                if (e instanceof Error && e.name === "TypeError") {
                  return false;
                }
              }
            }
            return true;
          };
        }
        async getDeliveredNotifications() {
          const deliveredSchemas = [];
          for (const notification of this.deliveredNotifications) {
            const deliveredSchema = {
              title: notification.title,
              id: parseInt(notification.tag),
              body: notification.body
            };
            deliveredSchemas.push(deliveredSchema);
          }
          return {
            notifications: deliveredSchemas
          };
        }
        async removeDeliveredNotifications(delivered) {
          for (const toRemove of delivered.notifications) {
            const found = this.deliveredNotifications.find((n) => n.tag === String(toRemove.id));
            found === null || found === void 0 ? void 0 : found.close();
            this.deliveredNotifications = this.deliveredNotifications.filter(() => !found);
          }
        }
        async removeDeliveredNotificationsById(options) {
          for (const id of options.ids) {
            const found = this.deliveredNotifications.find((n) => n.tag === String(id));
            found === null || found === void 0 ? void 0 : found.close();
            this.deliveredNotifications = this.deliveredNotifications.filter((n) => n !== found);
          }
        }
        async removeAllDeliveredNotifications() {
          for (const notification of this.deliveredNotifications) {
            notification.close();
          }
          this.deliveredNotifications = [];
        }
        async getByIds(options) {
          const ids = options.ids.map((id) => String(id));
          const scheduled = this.pending.filter((n) => ids.includes(String(n.id)));
          const delivered = this.deliveredNotifications.filter((n) => ids.includes(n.tag)).map((n) => this.deliveredToSchema(n));
          return { notifications: [...scheduled, ...delivered] };
        }
        async getAll(options) {
          const scheduled = [...this.pending];
          const delivered = this.deliveredNotifications.map((n) => this.deliveredToSchema(n));
          if ((options === null || options === void 0 ? void 0 : options.state) === "SCHEDULED") {
            return { notifications: scheduled };
          }
          if ((options === null || options === void 0 ? void 0 : options.state) === "TRIGGERED") {
            return { notifications: delivered };
          }
          return { notifications: [...scheduled, ...delivered] };
        }
        deliveredToSchema(notification) {
          return {
            title: notification.title,
            id: parseInt(notification.tag),
            body: notification.body
          };
        }
        async createChannel() {
          throw this.unimplemented("Not implemented on web.");
        }
        async deleteChannel() {
          throw this.unimplemented("Not implemented on web.");
        }
        async listChannels() {
          throw this.unimplemented("Not implemented on web.");
        }
        async schedule(options) {
          if (!this.hasNotificationSupport()) {
            throw this.unavailable("Notifications not supported in this browser.");
          }
          for (const notification of options.notifications) {
            this.sendNotification(notification);
          }
          return {
            notifications: options.notifications.map((notification) => ({
              id: notification.id
            }))
          };
        }
        async update(options) {
          if (!this.hasNotificationSupport()) {
            throw this.unavailable("Notifications not supported in this browser.");
          }
          const updated = [];
          for (const notification of options.notifications) {
            const index = this.pending.findIndex((n) => n.id === notification.id);
            if (index === -1) {
              continue;
            }
            this.pending.splice(index, 1);
            this.sendNotification(notification);
            updated.push(notification);
          }
          return {
            notifications: updated.map((notification) => ({ id: notification.id }))
          };
        }
        async getPending() {
          return {
            notifications: this.pending
          };
        }
        async cancelAll() {
          this.pending = [];
        }
        async registerActionTypes() {
          throw this.unimplemented("Not implemented on web.");
        }
        async cancel(pending) {
          this.pending = this.pending.filter((notification) => !pending.notifications.find((n) => n.id === notification.id));
        }
        async areEnabled() {
          const { display } = await this.checkPermissions();
          return {
            value: display === "granted"
          };
        }
        async changeExactNotificationSetting() {
          throw this.unimplemented("Not implemented on web.");
        }
        async checkExactNotificationSetting() {
          throw this.unimplemented("Not implemented on web.");
        }
        async requestPermissions() {
          if (!this.hasNotificationSupport()) {
            throw this.unavailable("Notifications not supported in this browser.");
          }
          const display = this.transformNotificationPermission(await Notification.requestPermission());
          return { display };
        }
        async checkPermissions() {
          if (!this.hasNotificationSupport()) {
            throw this.unavailable("Notifications not supported in this browser.");
          }
          const display = this.transformNotificationPermission(Notification.permission);
          return { display };
        }
        transformNotificationPermission(permission) {
          switch (permission) {
            case "granted":
              return "granted";
            case "denied":
              return "denied";
            default:
              return "prompt";
          }
        }
        sendPending() {
          var _a;
          const toRemove = [];
          const now = (/* @__PURE__ */ new Date()).getTime();
          for (const notification of this.pending) {
            if (((_a = notification.schedule) === null || _a === void 0 ? void 0 : _a.at) && notification.schedule.at.getTime() <= now) {
              this.buildNotification(notification);
              toRemove.push(notification);
            }
          }
          this.pending = this.pending.filter((notification) => !toRemove.find((n) => n === notification));
        }
        sendNotification(notification) {
          var _a;
          if ((_a = notification.schedule) === null || _a === void 0 ? void 0 : _a.at) {
            const diff = notification.schedule.at.getTime() - (/* @__PURE__ */ new Date()).getTime();
            this.pending.push(notification);
            setTimeout(() => {
              this.sendPending();
            }, diff);
            return;
          }
          this.buildNotification(notification);
        }
        buildNotification(notification) {
          const localNotification = new Notification(notification.title, {
            body: notification.body,
            tag: String(notification.id)
          });
          localNotification.addEventListener("click", this.onClick.bind(this, notification), false);
          localNotification.addEventListener("show", this.onShow.bind(this, notification), false);
          localNotification.addEventListener("close", () => {
            this.deliveredNotifications = this.deliveredNotifications.filter(() => !this);
          }, false);
          this.deliveredNotifications.push(localNotification);
          return localNotification;
        }
        onClick(notification) {
          const data = {
            actionId: "tap",
            notification
          };
          this.notifyListeners("localNotificationActionPerformed", data);
        }
        onShow(notification) {
          this.notifyListeners("localNotificationReceived", notification);
        }
      };
    }
  });

  // node_modules/@capacitor/share/dist/esm/web.js
  var web_exports5 = {};
  __export(web_exports5, {
    ShareWeb: () => ShareWeb
  });
  var ShareWeb;
  var init_web5 = __esm({
    "node_modules/@capacitor/share/dist/esm/web.js"() {
      init_dist();
      ShareWeb = class extends WebPlugin {
        async canShare() {
          if (typeof navigator === "undefined" || !navigator.share) {
            return { value: false };
          } else {
            return { value: true };
          }
        }
        async share(options) {
          if (typeof navigator === "undefined" || !navigator.share) {
            throw this.unavailable("Share API not available in this browser");
          }
          await navigator.share({
            title: options.title,
            text: options.text,
            url: options.url
          });
          return {};
        }
      };
    }
  });

  // node_modules/@capacitor/filesystem/dist/esm/index.js
  init_dist();

  // node_modules/@capacitor/synapse/dist/synapse.mjs
  function s(t) {
    t.CapacitorUtils.Synapse = new Proxy(
      {},
      {
        get(e, n) {
          return new Proxy({}, {
            get(w, o) {
              return (c, p, r) => {
                const i = t.Capacitor.Plugins[n];
                if (i === void 0) {
                  r(new Error(`Capacitor plugin ${n} not found`));
                  return;
                }
                if (typeof i[o] != "function") {
                  r(new Error(`Method ${o} not found in Capacitor plugin ${n}`));
                  return;
                }
                (async () => {
                  try {
                    const a = await i[o](c);
                    p(a);
                  } catch (a) {
                    r(a);
                  }
                })();
              };
            }
          });
        }
      }
    );
  }
  function u(t) {
    t.CapacitorUtils.Synapse = new Proxy(
      {},
      {
        get(e, n) {
          return t.cordova.plugins[n];
        }
      }
    );
  }
  function f(t = false) {
    typeof window > "u" || (window.CapacitorUtils = window.CapacitorUtils || {}, window.Capacitor !== void 0 && !t ? s(window) : window.cordova !== void 0 && u(window));
  }

  // node_modules/@capacitor/filesystem/dist/esm/index.js
  init_definitions();
  var Filesystem = registerPlugin("Filesystem", {
    web: () => Promise.resolve().then(() => (init_web(), web_exports)).then((m) => new m.FilesystemWeb())
  });
  f();

  // src/store.js
  var directory = Directory.Library;
  var FILES = ["eclore-a.json", "eclore-b.json"];
  var COL = ["meta", "goals", "tasks", "habits", "days", "vision", "letters"];
  var photos = {};
  var rev = 0;
  var waiting = null;
  var timer;
  var chain = Promise.resolve();
  var fail = () => {
  };
  var onError = (f2) => {
    fail = f2;
  };
  var read = async (path) => {
    try {
      return JSON.parse((await Filesystem.readFile({ path, directory, encoding: Encoding.UTF8 })).data);
    } catch {
      return null;
    }
  };
  async function load() {
    const best2 = (await Promise.all(FILES.map(read))).filter((d) => d?.S).sort((a, b) => b.rev - a.rev)[0];
    rev = best2?.rev || 0;
    return best2?.S || {};
  }
  function save(S2) {
    waiting = S2;
    clearTimeout(timer);
    timer = setTimeout(flush, 250);
  }
  function flush() {
    clearTimeout(timer);
    if (!waiting) return chain;
    const n = rev + 1, data = JSON.stringify({ rev: n, S: waiting });
    waiting = null;
    rev = n;
    return chain = chain.then(() => Filesystem.writeFile({ path: FILES[n % 2], directory, encoding: Encoding.UTF8, data })).catch(() => fail());
  }
  var ok = (id) => typeof id === "string" && /^[\w-]{1,40}$/.test(id);
  var file = (id) => `photos/${id}.jpg`;
  var photo = (id) => photos[id] || "";
  async function addPhoto(id, dataUrl) {
    await Filesystem.writeFile({ path: file(id), directory, data: dataUrl.split(",")[1], recursive: true });
    photos[id] = dataUrl;
    return id;
  }
  async function loadPhotos(ids) {
    await Promise.all(ids.filter(ok).map(async (id) => {
      try {
        photos[id] = "data:image/jpeg;base64," + (await Filesystem.readFile({ path: file(id), directory })).data;
      } catch {
      }
    }));
    try {
      const { files } = await Filesystem.readdir({ path: "photos", directory });
      for (const f2 of files) if (!ids.includes(f2.name.replace(".jpg", ""))) await Filesystem.deleteFile({ path: "photos/" + f2.name, directory });
    } catch {
    }
  }
  async function wipe() {
    clearTimeout(timer);
    waiting = null;
    await chain;
    for (const path of FILES) try {
      await Filesystem.deleteFile({ path, directory });
    } catch {
    }
    try {
      await Filesystem.rmdir({ path: "photos", directory, recursive: true });
    } catch {
    }
    for (const k in photos) delete photos[k];
    rev = 0;
  }
  async function backup(S2) {
    const used = Object.values(S2.vision).map((v) => v.img).filter((id) => photos[id]);
    const data = JSON.stringify({ app: "eclore", version: 1, date: (/* @__PURE__ */ new Date()).toISOString(), S: S2, photos: Object.fromEntries(used.map((id) => [id, photos[id]])) });
    const path = `Eclore-sauvegarde-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.json`;
    const { uri } = await Filesystem.writeFile({ path, directory: Directory.Cache, encoding: Encoding.UTF8, data });
    return { uri, path, data };
  }
  var obj = (x) => x && typeof x === "object" && !Array.isArray(x);
  var DAY = /^\d{4}-\d\d-\d\d$/;
  function parse(text) {
    const b = JSON.parse(text);
    if (b?.app !== "eclore" || b.version !== 1 || !obj(b.S)) throw Error("format");
    const S2 = {};
    for (const c of COL) {
      S2[c] = {};
      for (const [id, v] of Object.entries(obj(b.S[c]) ? b.S[c] : {})) if (/^[\w-]{1,40}$/.test(id) && obj(v) && (c !== "days" && c !== "letters" || DAY.test(id))) S2[c][id] = v;
    }
    for (const v of [...Object.values(S2.goals), ...Object.values(S2.tasks), ...Object.values(S2.habits), ...Object.values(S2.letters)]) if (typeof v.t !== "string") throw Error("format");
    for (const g of Object.values(S2.goals)) g.steps = (Array.isArray(g.steps) ? g.steps : []).filter((s2) => obj(s2) && typeof s2.t === "string" && ok(s2.id));
    for (const t of Object.values(S2.tasks)) if (t.date && !DAY.test(t.date)) t.date = null;
    for (const h of Object.values(S2.habits)) if (!Array.isArray(h.days)) h.days = [1, 2, 3, 4, 5, 6, 0];
    return { S: S2, photos: obj(b.photos) ? b.photos : {} };
  }
  async function restore(b) {
    for (const [id, d] of Object.entries(b.photos)) if (ok(id) && /^data:image\/jpeg;base64,[\w+/=]+$/.test(d)) await addPhoto(id, d);
  }

  // src/native.js
  init_dist();

  // node_modules/@capacitor/app/dist/esm/index.js
  init_dist();
  var App = registerPlugin("App", {
    web: () => Promise.resolve().then(() => (init_web2(), web_exports2)).then((m) => new m.AppWeb())
  });

  // node_modules/@capacitor/haptics/dist/esm/index.js
  init_dist();
  init_definitions2();
  var Haptics = registerPlugin("Haptics", {
    web: () => Promise.resolve().then(() => (init_web3(), web_exports3)).then((m) => new m.HapticsWeb())
  });

  // node_modules/@capacitor/local-notifications/dist/esm/index.js
  init_dist();

  // node_modules/@capacitor/local-notifications/dist/esm/definitions.js
  var Weekday;
  (function(Weekday2) {
    Weekday2[Weekday2["Sunday"] = 1] = "Sunday";
    Weekday2[Weekday2["Monday"] = 2] = "Monday";
    Weekday2[Weekday2["Tuesday"] = 3] = "Tuesday";
    Weekday2[Weekday2["Wednesday"] = 4] = "Wednesday";
    Weekday2[Weekday2["Thursday"] = 5] = "Thursday";
    Weekday2[Weekday2["Friday"] = 6] = "Friday";
    Weekday2[Weekday2["Saturday"] = 7] = "Saturday";
  })(Weekday || (Weekday = {}));

  // node_modules/@capacitor/local-notifications/dist/esm/index.js
  var LocalNotifications = registerPlugin("LocalNotifications", {
    web: () => Promise.resolve().then(() => (init_web4(), web_exports4)).then((m) => new m.LocalNotificationsWeb())
  });

  // node_modules/@capacitor/share/dist/esm/index.js
  init_dist();
  var Share = registerPlugin("Share", {
    web: () => Promise.resolve().then(() => (init_web5(), web_exports5)).then((m) => new m.ShareWeb())
  });

  // node_modules/@capacitor/status-bar/dist/esm/index.js
  init_dist();

  // node_modules/@capacitor/status-bar/dist/esm/definitions.js
  var Style;
  (function(Style2) {
    Style2["Dark"] = "DARK";
    Style2["Light"] = "LIGHT";
    Style2["Default"] = "DEFAULT";
  })(Style || (Style = {}));
  var Animation;
  (function(Animation2) {
    Animation2["None"] = "NONE";
    Animation2["Slide"] = "SLIDE";
    Animation2["Fade"] = "FADE";
  })(Animation || (Animation = {}));

  // node_modules/@capacitor/status-bar/dist/esm/index.js
  var StatusBar = registerPlugin("StatusBar");

  // src/native.js
  var phone = Capacitor.isNativePlatform();
  var tap = () => {
    if (phone) Haptics.impact({ style: ImpactStyle.Light }).catch(() => {
    });
  };
  async function allowed() {
    try {
      return (await LocalNotifications.requestPermissions()).display === "granted";
    } catch {
      return false;
    }
  }
  var timer2;
  var chain2 = Promise.resolve();
  function plan(S2) {
    if (!phone) return;
    clearTimeout(timer2);
    timer2 = setTimeout(() => {
      chain2 = chain2.then(() => schedule(S2)).catch(() => {
      });
    }, 1200);
  }
  function reminders(S2, now = /* @__PURE__ */ new Date()) {
    const p = S2.meta.prefs || {}, list = [], hm = (s2) => ({ hour: +s2.slice(0, 2), minute: +s2.slice(3, 5) });
    if (p.matin) list.push({ id: 1, title: "Ta journée t’attend", body: "Choisis ce qui compte aujourd’hui.", schedule: { on: hm(p.matinH || "08:00") }, extra: { v: "jour" } });
    if (p.soir) list.push({ id: 2, title: "Un mot avant de dormir ?", body: "Quelques lignes dans ton journal suffisent.", schedule: { on: hm(p.soirH || "20:30") }, extra: { v: "journal" } });
    if (p.taches) Object.values(S2.tasks).filter((t) => t.date && t.time && !t.done).map((t) => {
      const [y, m, d] = t.date.split("-").map(Number), { hour, minute } = hm(t.time);
      return { t, at: new Date(y, m - 1, d, hour, minute) };
    }).filter((x) => x.at > now).sort((a, b) => a.at - b.at).slice(0, 50).forEach((x, i) => list.push({ id: 100 + i, title: x.t.t, body: "C’est l’heure.", schedule: { at: x.at }, extra: { v: "jour" } }));
    return list;
  }
  async function schedule(S2) {
    const { notifications } = await LocalNotifications.getPending();
    if (notifications.length) await LocalNotifications.cancel({ notifications: notifications.map(({ id }) => ({ id })) });
    const list = reminders(S2);
    if (list.length && (await LocalNotifications.checkPermissions()).display === "granted") await LocalNotifications.schedule({ notifications: list });
  }
  async function share({ uri, path, data }) {
    if (phone) {
      try {
        await Share.share({ title: "Sauvegarde Éclore", files: [uri] });
      } catch (e) {
        if (!/cancel/i.test(e?.message || "")) throw e;
      }
      return;
    }
    const f2 = new File([data], path, { type: "application/json" });
    if (navigator.canShare?.({ files: [f2] })) {
      try {
        await navigator.share({ files: [f2] });
      } catch (e) {
        if (e?.name !== "AbortError") throw e;
      }
      return;
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([data], { type: "application/json" }));
    a.download = path;
    a.click();
  }
  function start(open, pause, resume) {
    if (!phone) return;
    StatusBar.setStyle({ style: Style.Dark }).catch(() => {
    });
    App.addListener("appStateChange", ({ isActive }) => isActive ? resume() : pause());
    LocalNotifications.addListener("localNotificationActionPerformed", (e) => open(e.notification.extra?.v === "journal" ? "journal" : "jour"));
  }

  // src/modeles.js
  var MOTS = ["Éclore", "Douceur", "Audace", "Racines", "Élan", "Équilibre", "Lumière", "Confiance"];
  var OBJECTIFS = [
    { t: "Courir 10 km", dom: "corps", steps: ["Choisir un plan d’entraînement", "Courir 3 km sans pause", "Courir 5 km", "Courir 8 km"] },
    { t: "Retrouver un bon sommeil", dom: "corps", steps: ["Choisir une heure de coucher", "Poser le téléphone hors de la chambre", "Tenir deux semaines"] },
    { t: "Lire 12 livres", dom: "esprit", target: 12, unit: "livres", step: 1 },
    { t: "Apprendre une langue", dom: "esprit", steps: ["Choisir ma méthode", "Tenir un mois", "Avoir une première conversation"] },
    { t: "Passer du temps à deux", dom: "amour", target: 24, unit: "moments", step: 1 },
    { t: "Voir plus souvent mes proches", dom: "amour", steps: ["Lister les personnes qui comptent", "Appeler quelqu’un chaque semaine", "Organiser un week-end ensemble"] },
    { t: "Lancer mon projet", dom: "travail", steps: ["Décrire l’idée en une phrase", "En parler à trois personnes", "Créer une première version", "La montrer au public"] },
    { t: "Changer de métier", dom: "travail", steps: ["Lister ce qui me plaît", "Rencontrer deux professionnels", "Commencer une formation"] },
    { t: "Me constituer une épargne", dom: "argent", target: 1e3, unit: "€", step: 50 },
    { t: "Préparer un beau voyage", dom: "joie", steps: ["Choisir la destination", "Fixer un budget", "Bloquer les dates", "Réserver"] },
    { t: "Reprendre une activité créative", dom: "joie", steps: ["Rassembler le matériel", "Bloquer un créneau par semaine", "Terminer une première pièce"] },
    { t: "Créer un petit jardin", dom: "joie", steps: ["Repérer la lumière", "Choisir trois plantes", "Tout mettre en pot"] }
  ];
  var HABITUDES = [
    { t: "Boire assez d’eau" },
    { t: "Bouger 30 minutes", days: [1, 3, 5] },
    { t: "Lire 10 pages" },
    { t: "Sortir prendre l’air" },
    { t: "Écrire trois lignes" },
    { t: "Une soirée sans écran", days: [0, 3] },
    { t: "Créer quelque chose", days: [6, 0] },
    { t: "Préparer ma semaine", days: [0] }
  ];

  // src/infos.js
  var SUPPORT = "frysonv@gmail.com";
  var CONFIDENTIALITE = "<p>Valentine Fryson édite l’application Éclore. En vigueur depuis le 30 décembre 2026.</p>\n<h3>Ce que nous collectons</h3><p>Rien. Éclore n’a ni compte, ni publicité, ni outil de mesure d’audience. Aucune donnée ne nous est envoyée, ni à un tiers.</p>\n<h3>Ce qui reste sur ton iPhone</h3><p>Ton prénom, tes objectifs, tâches, habitudes, pages de journal, niveaux d’énergie, heures de sommeil et photos choisies sont enregistrés dans l’espace privé de l’application. Si tu sauvegardes ton iPhone avec iCloud ou un ordinateur, ces données peuvent faire partie de cette sauvegarde, gérée par Apple et par toi.</p>\n<h3>Photos et rappels</h3><p>L’application n’accède qu’aux images que tu choisis ou prends pour ton tableau de vision. Les rappels sont programmés par ton iPhone lui-même, seulement si tu les actives.</p>\n<h3>Conservation et suppression</h3><p>Tes données restent tant que tu les gardes. Tu peux tout supprimer dans Réglages, Tout effacer, ou en supprimant l’application. Les fichiers de sauvegarde que tu as créés sont à supprimer là où tu les as rangés.</p>\n<h3>Tes droits</h3><p>Comme nous ne recevons aucune donnée, nous ne pouvons ni les consulter ni les rendre : le contrôle t’appartient entièrement. Tu peux retirer l’accès aux photos, à l’appareil photo et aux notifications dans les réglages de ton iPhone.</p>\n<h3>Contact</h3><p>frysonv@gmail.com</p>\n";

  // src/app.js
  var $ = (s2) => document.querySelector(s2);
  var esc = (s2) => String(s2 ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
  var pad = (n) => String(n).padStart(2, "0");
  var ymd = (d) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  var dt = (s2) => {
    const [a, b, c] = s2.split("-").map(Number);
    return new Date(a, b - 1, c);
  };
  var add = (s2, n) => {
    const d = dt(s2);
    d.setDate(d.getDate() + n);
    return ymd(d);
  };
  var today = () => ymd(/* @__PURE__ */ new Date());
  var fmt = (s2, o) => dt(s2).toLocaleDateString("fr-FR", o);
  var monday = (s2) => add(s2, -((dt(s2).getDay() + 6) % 7));
  var uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  var DOM = { corps: ["Corps", "#8fdcb6"], esprit: ["Esprit", "#9db4ff"], amour: ["Amour", "#f7a3c8"], travail: ["Travail", "#f0c778"], argent: ["Argent", "#cfe88a"], joie: ["Joie", "#c9a0f5"] };
  var PARTS = ["Matin", "Après-midi", "Soir"];
  var JJ = ["D", "L", "M", "M", "J", "V", "S"];
  var JN = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
  var WD = [1, 2, 3, 4, 5, 6, 0];
  var EN = ["À plat", "Douce", "Correcte", "Bonne", "Rayonnante"];
  var GR = ["linear-gradient(150deg,#e9a5d3,#b88be0)", "linear-gradient(150deg,#f5dba8,#e2ac88)", "linear-gradient(150deg,#a9bcff,#8b93e6)", "linear-gradient(150deg,#a5e6c4,#6dbd9f)", "linear-gradient(150deg,#f4d782,#dda45b)", "linear-gradient(150deg,#f9b8b4,#df88ae)"];
  var AFF = ["J’avance à mon rythme, et j’avance.", "Je construis une vie qui me ressemble.", "Petit pas après petit pas, je deviens solide.", "Je suis capable d’apprendre tout ce qui m’attire.", "Je mérite la douceur autant que l’ambition.", "Ce que je commence aujourd’hui portera ses fruits.", "J’ai le droit de débuter, et de savourer chaque progrès.", "Mon énergie est précieuse, je la place bien.", "Je fais de la place pour ce qui compte.", "Je me fais confiance, même sans tout savoir.", "Ma régularité vaut mieux que ma perfection.", "Aujourd’hui, je choisis une chose et je la fais bien.", "Je suis exactement au bon endroit pour grandir.", "Mes idées méritent d’exister."];
  var ICO = { roue: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M12 3v6M12 15v6M3 12h6M15 12h6"/>', jour: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>', faire: '<rect x="4" y="5" width="16" height="16" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>', objectifs: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>', habitudes: '<path d="M4 12l5 5L20 6"/>', vision: '<path d="M12 3l2.5 6.5L21 12l-6.500 2.500L12 21l-2.500-6.500L3 12l6.500-2.500z"/>', journal: '<path d="M5 4h12a2 2 0 012 2v14H7a2 2 0 01-2-2zM9 9h6M9 13h6"/>', gear: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.500"/><circle cx="8" cy="17" r="2.500"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>', l: '<path d="M15 5l-7 7 7 7"/>', r: '<path d="M9 5l7 7-7 7"/>', plus: '<path d="M12 5v14M5 12h14"/>' };
  var ic = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICO[n]}</svg>`;
  var NAV = { roue: "Roue", jour: "Jour", faire: "À faire", objectifs: "Objectifs", habitudes: "Habitudes", vision: "Vision", journal: "Journal" };
  var COL2 = ["meta", "goals", "tasks", "habits", "days", "vision", "letters"];
  var S = Object.fromEntries(COL2.map((c) => [c, {}]));
  var V = "roue";
  var day = today();
  var mon = today().slice(0, 7);
  var filt = "";
  var aff = 0;
  var D = {};
  var dl = null;
  var ready = false;
  var shown = "";
  var wy = 0;
  var O = null;
  var last = today();
  function put(c, id, v) {
    if (v) S[c][id] = v;
    else delete S[c][id];
    save(S);
    plan(S);
  }
  var all = (c) => Object.entries(S[c]).map(([id, v]) => ({ ...v, id }));
  var by = (a, k) => a.sort((x, y) => (x[k] ?? 0) - (y[k] ?? 0));
  var upd = (c, id, q) => {
    const { id: _, ...v } = { ...S[c][id], ...q };
    put(c, id, v);
  };
  var getDay = (d) => S.days[d] || {};
  var setDay = (d, q) => put("days", d, { ...getDay(d), ...q });
  var me = () => ({ mot: "Élan", phrase: "Je construis une vie qui me ressemble.", nom: "", ...S.meta.main });
  var prefs = () => ({ matin: false, matinH: "08:00", soir: false, soirH: "20:30", taches: false, ...S.meta.prefs });
  var year = () => {
    const y = (/* @__PURE__ */ new Date()).getFullYear();
    if ((/* @__PURE__ */ new Date()).getMonth() < 11) return y;
    const lim = y + "-12-01";
    return Object.keys(S.days).some((d) => d < lim) || all("tasks").some((t) => t.done && t.done < lim) ? y : y + 1;
  };
  var goals = () => by(all("goals"), "o");
  var habits = () => by(all("habits"), "o");
  var due = (h, d) => (h.days || WD).includes(dt(d).getDay());
  var kept = (h, d) => !!getDay(d).h?.[h.id];
  var prog = (g) => g.done ? 100 : g.target ? Math.min(100, Math.round((g.cur || 0) / g.target * 100)) : g.steps?.length ? Math.round(g.steps.filter((s2) => s2.d).length / g.steps.length * 100) : 0;
  var ofDay = (d) => all("tasks").filter((t) => t.date === d).sort((a, b) => a.part - b.part || (a.time || "99").localeCompare(b.time || "99") || a.o - b.o);
  function streak(h) {
    let n = 0, d = today();
    if (!kept(h, d)) d = add(d, -1);
    for (let i = 0; i < 400; i++, d = add(d, -1)) {
      if (!due(h, d)) continue;
      if (!kept(h, d)) break;
      n++;
    }
    return n;
  }
  function best() {
    const ds = Object.keys(S.days).sort();
    if (!ds.length) return 0;
    let m = 0;
    for (const h of habits()) {
      let n = 0;
      for (let d = ds[0]; d <= today(); d = add(d, 1)) {
        if (!due(h, d)) continue;
        n = kept(h, d) ? n + 1 : 0;
        m = Math.max(m, n);
      }
    }
    return m;
  }
  var checks = (d) => Object.values(getDay(d).h || {}).filter(Boolean).length;
  var doneOn = (d) => all("tasks").filter((t) => t.done === d).length;
  var hello = () => {
    const h = (/* @__PURE__ */ new Date()).getHours();
    return (h < 5 || h >= 18 ? "Bonsoir" : "Bonjour") + (me().nom ? ", " + me().nom : "");
  };
  var nowPart = () => {
    const h = (/* @__PURE__ */ new Date()).getHours();
    return h < 12 ? 0 : h < 18 ? 1 : 2;
  };
  function toast(m, fn, l = "Annuler") {
    const t = $("#toast");
    t.replaceChildren(m);
    if (fn) {
      const b = document.createElement("button");
      b.textContent = l;
      b.onclick = () => {
        t.hidden = true;
        fn();
        render();
      };
      t.append(b);
    }
    t.hidden = false;
    clearTimeout(toast.i);
    toast.i = setTimeout(() => t.hidden = true, 6e3);
  }
  var ring = (p, c) => `<svg class="ring" viewBox="0 0 64 64" role="img" aria-label="${p} %"><circle cx="32" cy="32" r="28" fill="none" stroke="#ffffff1c" stroke-width="5"/><circle cx="32" cy="32" r="28" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round" pathLength="100" stroke-dasharray="${p} 100" ${p ? "" : 'opacity="0"'} transform="rotate(-90 32 32)"/><text x="32" y="37">${p}%</text></svg>`;
  var ck = (a, id, on, l) => `<button class="ck" data-a="${a}" data-id="${esc(id)}" aria-pressed="${!!on}" aria-label="${esc(l)}"></button>`;
  var inp = (id, ph, b) => `<form class="row" data-f="${esc(id)}"><input id="${esc(id)}" value="${esc(D[id])}" placeholder="${esc(ph)}" aria-label="${esc(ph)}" autocomplete="off"><button class="${b ? "b p" : "ib"}" aria-label="${b || "Ajouter"}">${b || ic("plus")}</button></form>`;
  var tk = (t, o = {}) => {
    const g = S.goals[t.goal];
    return `<div class="t ${t.done ? "dn" : ""}">${ck("task", t.id, t.done, t.t)}<button class="tx" data-a="edit" data-k="task" data-id="${esc(t.id)}"><span>${esc(t.t)}</span>${t.time ? `<span class="chip">${esc(t.time.replace(":", "h"))}</span>` : ""}${o.date && t.date ? `<span class="chip">${esc(fmt(t.date, { day: "numeric", month: "short" }))}</span>` : ""}${g ? `<span class="chip" style="background:${DOM[g.dom]?.[1]}3a">${esc(g.t)}</span>` : ""}${t.flag ? '<span class="chip" style="background:#ffd9a0;color:#38230a">Priorité</span>' : ""}</button>${o.move ? `<button class="b" data-a="totoday" data-id="${esc(t.id)}" aria-label="Déplacer à aujourd’hui">→ Auj.</button>` : ""}</div>`;
  };
  var views = {
    roue() {
      const m = me(), d = today(), T = ofDay(d), H = habits().filter((h) => due(h, d)), G = goals(), open = all("tasks").filter((t) => !t.done).length, left = Math.round((new Date(year(), 0, 1) - dt(d)) / 864e5);
      const seg = [["Vision", all("vision").length ? all("vision").length + " envies" : "à créer", "vision"], ["Jour", T.length ? T.filter((t) => !t.done).length + " à faire" : "libre", "jour"], ["Habitudes", H.filter((h) => kept(h, d)).length + " sur " + H.length, "habitudes"], ["Objectifs", (G.length ? Math.round(G.reduce((a, g) => a + prog(g), 0) / G.length) : 0) + " %", "objectifs"], ["À faire", open + " en cours", "faire"], ["Journal", getDay(d).journal ? "écrit" : "à écrire", "journal"]];
      const P = (r, a) => [r * Math.sin(a * Math.PI / 180), -r * Math.cos(a * Math.PI / 180)].map((x) => x.toFixed(1)).join(" ");
      return `<div class="home"><p class="lab">${esc(hello())}${left > 0 ? ` · ${year()} commence dans ${left} jour${left > 1 ? "s" : ""}` : ""}</p><h1>Ton <i>${year()}</i></h1><button class="ib gear" data-a="go" data-v="reglages" aria-label="Réglages">${ic("gear")}</button>
<svg class="wheel" viewBox="-205 -205 410 410"><defs><radialGradient id="wg" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="200"><stop offset=".4" stop-color="#b58bd9"/><stop offset=".72" stop-color="#f0b3da"/><stop offset="1" stop-color="#ab86dc"/></radialGradient></defs>
${seg.map((s2, i) => {
        const a = i * 60 + 1.6, b = i * 60 + 58.4, [x, y] = P(137, i * 60 + 30).split(" ").map(Number);
        return `<g role="button" tabindex="0" data-a="go" data-v="${s2[2]}" aria-label="${s2[0]}, ${s2[1]}" style="animation-delay:${i * 70}ms"><path fill="url(#wg)" d="M${P(82, a + 1.5)}L${P(196, a)}A196 196 0 0 1 ${P(196, b)}L${P(82, b - 1.5)}A82 82 0 0 0 ${P(82, a + 1.5)}Z"/><text x="${x}" y="${y}">${s2[0]}</text><text class="s" x="${x}" y="${y + 18}">${s2[1]}</text></g>`;
      }).join("")}
<g role="button" tabindex="0" data-a="edit" data-k="mot" aria-label="Changer mon mot de l’année"><circle r="73" fill="#1b0f25"/><text y="3" style="fill:#fbe9f7;font-style:italic;font-size:${Math.min(27, 190 / Math.max(5, m.mot.length))}px">${esc(m.mot)}</text><text class="s" y="26" style="fill:#cdb4d6">${year()}</text></g></svg>
<p class="lab">Touche une part de ton année</p><button class="b p" data-a="go" data-v="jour">Ouvrir ma journée</button></div>`;
    },
    jour() {
      const m = me(), T = ofDay(day), is = day === today(), x = getDay(day), e = x.energy ?? 2, L = is ? all("tasks").filter((t) => !t.done && t.date && t.date < day) : [], H = habits().filter((h) => due(h, day)), A = AFF[(Math.floor(dt(day) / 864e5) + aff) % AFF.length];
      return `<div class="st"><div class="row wrap sp"><div><p class="lab">${esc(hello())}</p><p class="se" style="font-size:20px;text-transform:capitalize">${fmt(day, { weekday: "long" })}</p><h1><i>${fmt(day, { day: "numeric", month: "long" })}</i></h1><p class="lab">${T.length ? `${T.filter((t) => t.done).length} sur ${T.length} choses faites` : "Rien de prévu pour l’instant"}</p></div>
<div class="row card" style="padding:0;border-radius:24px"><button class="ib" data-a="day" data-n="-1" aria-label="Jour précédent">${ic("l")}</button><button data-a="day" data-n="0" style="min-height:44px">${is ? "Aujourd’hui" : "Revenir à aujourd’hui"}</button><button class="ib" data-a="day" data-n="1" aria-label="Jour suivant">${ic("r")}</button></div></div>
<div class="two"><div class="card st plan"><h2>Le plan du jour</h2>
${L.length ? `<div class="late"><div class="row sp"><span class="lab">En retard</span><button class="b" data-a="alltoday">Tout mettre à aujourd’hui</button></div>${L.map((t) => tk(t, { date: 1, move: 1 })).join("")}</div>` : ""}
${PARTS.map((p, i) => `<div class="part"><div class="row sp"><span class="lab">${p}</span>${is && nowPart() === i ? '<span class="chip" style="background:var(--pink);color:var(--dark);font-weight:600">Maintenant</span>' : ""}</div>${T.filter((t) => t.part === i).map((t) => tk(t)).join("") || '<p class="lab" style="padding:6px 0">Libre</p>'}</div>`).join("")}
${inp("newtask", "Ajouter… « appeler maman 17h »")}</div>
<div class="st"><div class="card st"><div class="row sp"><span class="lab">Mot de l’année</span><button class="se" data-a="edit" data-k="mot" style="font-size:26px;min-height:44px"><i>${esc(m.mot)}</i></button></div><p class="se" style="font-size:18px">${esc(m.phrase)}</p><div class="part st"><span class="lab">Affirmation du jour</span><i style="font-size:19px">${A}</i><div class="row wrap">${"speechSynthesis" in window ? '<button class="b" data-a="say">Écouter</button>' : ""}<button class="b" data-a="aff">Une autre</button></div></div></div>
<div class="card"><div class="row sp"><span class="lab">Énergie</span><i id="enl">${x.energy == null ? "à noter" : EN[e]}</i></div><input type="range" id="energy" min="0" max="4" step="1" value="${e}" aria-label="Énergie"><div class="row wrap sp"><div class="row"><span class="lab">Sommeil</span><button class="ib" data-a="sleep" data-n="-.5" aria-label="Moins de sommeil">−</button><b>${x.sleep != null ? String(x.sleep).replace(".", ",") + " h" : "–"}</b><button class="ib" data-a="sleep" data-n=".5" aria-label="Plus de sommeil">+</button></div>${is && T.some((t) => !t.done) ? '<button class="b" data-a="gentle">Journée douce</button>' : ""}</div></div>
<div class="card"><h2>Habitudes</h2>${H.map((h) => hab(h, day)).join("") || '<p class="lab">Aucune habitude ce jour-là.</p>'}</div></div></div></div>`;
    },
    reglages() {
      return settings();
    },
    habitudes() {
      const w = monday(today()), H = habits();
      return `<div class="st"><div class="row wrap sp"><h1>Ce que tu <i>répètes</i></h1><button class="b p" data-a="edit" data-k="habit">Nouvelle habitude</button></div><div class="two eq">${H.map((h) => `<div class="card"><div class="row sp">${ck("habit", h.id, kept(h, today()), h.t).replace("data-a", `data-d="${today()}" data-a`)}<div class="g"><h3>${esc(h.t)}</h3><p class="lab">${due(h, today()) ? esc(h.plan?.[dt(today()).getDay()] || "Prévue aujourd’hui") : "Repos aujourd’hui"}</p></div><button class="ib" data-a="edit" data-k="habit" data-id="${h.id}" aria-label="Modifier ${esc(h.t)}">${ic("edit")}</button></div><div class="row wd" style="justify-content:space-between;gap:2px;margin-top:10px">${WD.map((n, i) => {
        const d = add(w, i);
        return due(h, d) ? `<button data-a="habit" data-id="${h.id}" data-d="${d}" aria-pressed="${kept(h, d)}" aria-label="${JN[n]}" ${d > today() ? 'disabled style="opacity:.55"' : ""}>${JJ[n]}</button>` : `<button disabled style="opacity:.25" aria-label="${JN[n]}, repos">${JJ[n]}</button>`;
      }).join("")}</div><p class="lab" style="margin-top:10px">Série en cours : <b style="color:var(--ink)">${streak(h)}</b></p></div>`).join("") || '<div class="card">Ajoute ta première habitude pour commencer.</div>'}</div></div>`;
    },
    objectifs() {
      const G = goals(), F2 = G.filter((g) => !filt || g.dom === filt);
      return `<div class="st"><div class="row wrap sp"><h1>L’année que tu <i>construis</i></h1><button class="b p" data-a="edit" data-k="goal">Nouvel objectif</button></div><div class="scroll"><button class="b" data-a="filt" data-v="" aria-pressed="${!filt}">Tout ${G.length}</button>${Object.entries(DOM).map(([k, v]) => `<button class="b" data-a="filt" data-v="${k}" aria-pressed="${filt === k}"><span class="dot" style="background:${v[1]}"></span>${v[0]} ${G.filter((g) => g.dom === k).length}</button>`).join("")}</div>
<div class="two eq">${F2.map((g) => {
        const c = DOM[g.dom] || DOM.joie;
        return `<div class="card st"><div class="row" style="align-items:flex-start">${ring(prog(g), c[1])}<div class="g"><p class="lab"><span class="dot" style="background:${c[1]}"></span>${c[0]}${g.due ? " · d’ici le " + esc(fmt(g.due, { day: "numeric", month: "long" })) : ""}</p><h3>${esc(g.t)}</h3><p class="lab">${esc(g.why)}</p></div><button class="ib" data-a="edit" data-k="goal" data-id="${g.id}" aria-label="Modifier ${esc(g.t)}">${ic("edit")}</button></div>
${g.target ? `<div><div class="bar"><b style="width:${prog(g)}%"></b></div><div class="row sp"><span><b>${(g.cur || 0).toLocaleString("fr-FR")}</b> <span class="lab">sur ${g.target.toLocaleString("fr-FR")} ${esc(g.unit)}</span></span><span class="row"><button class="ib" data-a="cur" data-id="${g.id}" data-n="-1" aria-label="Retirer">−</button><button class="b" data-a="cur" data-id="${g.id}" data-n="1">+${g.step || 1}</button></span></div></div>` : ""}
<div>${(g.steps || []).map((s2) => `<div class="t ${s2.d ? "dn" : ""}">${ck("step", g.id + "|" + s2.id, s2.d, s2.t)}<span class="tx"><span>${esc(s2.t)}</span></span>${s2.d ? "" : `<button class="b" data-a="stepday" data-id="${g.id}|${s2.id}" aria-label="Faire aujourd’hui">→ Auj.</button>`}<button class="ib" data-a="delstep" data-id="${g.id}|${s2.id}" aria-label="Supprimer l’étape">×</button></div>`).join("")}</div>
${inp("step-" + g.id, "Ajouter une étape")}<div class="row wrap"><button class="b" data-a="gdone" data-id="${g.id}">${g.done ? "Rouvrir" : "Marquer atteint"}</button></div></div>`;
      }).join("") || '<div class="card">Aucun objectif ici pour l’instant.</div>'}</div></div>`;
    },
    faire() {
      const [y, m] = mon.split("-").map(Number), n = new Date(y, m, 0).getDate(), off = (new Date(y, m - 1, 1).getDay() + 6) % 7, O2 = all("tasks").filter((t) => !t.done), nd = by(O2.filter((t) => !t.date), "o"), up = O2.filter((t) => t.date).sort((a, b) => a.date.localeCompare(b.date) || a.part - b.part);
      return `<div class="st"><h1>Tout ce qui t’<i>attend</i></h1><div class="two eq"><div class="card st"><div class="row sp"><button class="ib" data-a="mon" data-n="-1" aria-label="Mois précédent">${ic("l")}</button><h2 style="text-transform:capitalize">${fmt(mon + "-01", { month: "long", year: "numeric" })}</h2><button class="ib" data-a="mon" data-n="1" aria-label="Mois suivant">${ic("r")}</button></div><div class="cal">${WD.map((i) => `<span class="lab">${JJ[i]}</span>`).join("")}${"<span></span>".repeat(off)}${Array.from({ length: n }, (_, i) => {
        const d = mon + "-" + pad(i + 1), k = all("tasks").filter((t) => t.date === d), g = goals().some((g2) => g2.due === d);
        return `<button class="${d === today() ? "now" : ""}" data-a="open" data-d="${d}" aria-label="${fmt(d, { day: "numeric", month: "long" })}, ${k.length} tâches">${i + 1}<small>${g ? "★" : ""}${"•".repeat(Math.min(3, k.length))}</small></button>`;
      }).join("")}</div><p class="lab">Touche un jour pour l’ouvrir. Un point par tâche, ★ pour l’échéance d’un objectif.</p></div>
<div class="st"><div class="card st"><h2>Un jour, sans date</h2>${inp("newany", "Une idée, ou « dentiste mardi 14h »")}<div>${nd.map((t) => tk(t, { move: 1 })).join("") || '<p class="lab">Vide ta tête ici.</p>'}</div></div><div class="card"><h2>Prévu</h2>${up.slice(0, 40).map((t) => tk(t, { date: 1 })).join("") || '<p class="lab">Rien de planifié.</p>'}</div></div></div></div>`;
    },
    journal() {
      const x = getDay(day), Q = ["Qu’est-ce qui t’a fait du bien aujourd’hui ?", "Quelle petite victoire veux-tu célébrer ?", "Qu’as-tu envie de laisser derrière toi ce soir ?", "Qu’as-tu appris sur toi cette semaine ?", "Quel moment veux-tu garder ?", "De quoi as-tu besoin demain ?", "Pour quoi ressens-tu de la gratitude ?"], P = Object.entries(S.days).filter(([d, v]) => v.journal && d !== day).sort((a, b) => b[0].localeCompare(a[0]));
      return `<div class="st"><div class="row sp"><h1><i>${fmt(day, { day: "numeric", month: "long" })}</i></h1><div class="row"><button class="ib" data-a="day" data-n="-1" aria-label="Jour précédent">${ic("l")}</button><button class="ib" data-a="day" data-n="1" aria-label="Jour suivant">${ic("r")}</button></div></div><div class="card st"><h3>${Q[dt(day).getDay()]}</h3><textarea id="journal" aria-label="Mon journal" placeholder="Écris librement…">${esc(x.journal)}</textarea><p class="lab" id="jst">S’enregistre tout seul, uniquement sur ton iPhone.</p></div>${P.length ? `<h2>Pages passées</h2>${P.slice(0, 60).map(([d, v]) => `<button class="card" style="text-align:left" data-a="open" data-d="${d}" data-j="1"><span class="lab">${fmt(d, { weekday: "long", day: "numeric", month: "long" })}</span><br>${esc(v.journal.slice(0, 140))}${v.journal.length > 140 ? "…" : ""}</button>`).join("")}` : ""}</div>`;
    },
    vision() {
      const m = me(), t = today(), ds = Object.keys(S.days), G = goals(), done = all("tasks").filter((x) => x.done), w0 = monday(t), wk = Array.from({ length: 7 }, (_, i) => doneOn(add(w0, i))), mx = Math.max(1, ...wk), l30 = Array.from({ length: 30 }, (_, i) => add(t, i - 29));
      const hp = l30.map((d) => {
        const h = habits().filter((h2) => due(h2, d));
        return h.length ? h.filter((h2) => kept(h2, d)).length / h.length : 0;
      }), en = l30.map((d) => getDay(d).energy).map((v, i) => [i, v]).filter((v) => v[1] != null);
      const act = /* @__PURE__ */ new Set([...ds.filter((d) => checks(d) || getDay(d).journal), ...done.map((x) => x.done)]), line = (a) => a.map(([i, v]) => `${(i * 10).toFixed(0)},${(84 - v * 76).toFixed(1)}`).join(" ");
      const Y = year() + wy, W = Array.from({ length: 52 }, (_, i) => {
        const s2 = add(Y + "-01-01", i * 7), e = i === 51 ? Y + "-12-31" : add(s2, 6);
        let n = 0;
        if (s2 <= t) for (let d = s2; d <= e; d = add(d, 1)) n += checks(d) + doneOn(d);
        return { s: s2, e, n };
      }), wm = Math.max(1, ...W.map((w) => w.n));
      const cnt = Object.keys(DOM).map((k) => {
        const ids = G.filter((g) => g.dom === k);
        return [k, ids.reduce((a, g) => a + (g.steps || []).filter((s2) => s2.d).length + done.filter((x) => x.goal === g.id && !x.step).length, 0)];
      }), tot = cnt.reduce((a, c) => a + c[1], 0);
      let acc = 0;
      const top = [...cnt].sort((a, b) => b[1] - a[1])[0];
      const lw = Object.keys(S.letters).sort().pop();
      return `<div class="st"><div><h1>${year()} <i>${esc(m.mot)}</i></h1><p class="se" style="font-size:19px;margin-top:8px">${esc(m.phrase)} <button data-a="edit" data-k="mot" style="text-decoration:underline;font:500 14px Figtree;min-height:32px">Modifier</button></p></div>
<div class="card st"><div class="row wrap sp"><h2>Ce que j’<i>appelle à moi</i></h2><button class="b p" data-a="edit" data-k="vision">Ajouter une image</button></div><div class="vb">${by(all("vision"), "o").map((v, i) => `<button data-a="edit" data-k="vision" data-id="${v.id}" class="${v.img ? "ph" : ""}" style="background-image:${photo(v.img) ? `linear-gradient(transparent 45%,#0009),url(${photo(v.img)})` : GR[(v.c ?? i) % 6]}">${esc(v.t)}</button>`).join("") || '<p class="lab">Ajoute une photo ou une envie, même en quelques mots.</p>'}</div></div>
<div class="card nums">${[[done.length, "choses faites"], [ds.reduce((a, d) => a + checks(d), 0), "habitudes cochées"], [act.size, "jours actifs"], [ds.filter((d) => getDay(d).journal).length, "pages de journal"], [best(), "meilleure série"]].map((x) => `<div><b>${x[0]}</b><span class="lab">${x[1]}</span></div>`).join("")}</div>
<div class="two eq"><div class="card"><h2>Cette semaine, <i>c’est fait</i></h2><div class="row" style="align-items:flex-end;height:130px;margin-top:8px">${wk.map((n, i) => `<div class="g" style="text-align:center"><span class="lab">${n || ""}</span><div style="height:${4 + n / mx * 72}px;border-radius:7px;background:linear-gradient(#f3b4dc,#a77bd0)"></div><span class="lab">${JJ[WD[i]]}</span></div>`).join("")}</div></div>
<div class="card st"><h2>30 derniers jours</h2><div><span class="lab">Habitudes tenues : ${Math.round(hp.reduce((a, b) => a + b, 0) / 30 * 100)} %</span><svg viewBox="-4 0 298 90" width="100%" height="60" preserveAspectRatio="none" aria-hidden="true"><polyline class="hl" vector-effect="non-scaling-stroke" points="${line(hp.map((v, i) => [i, v]))}"/></svg></div><div><span class="lab">Énergie : ${en.length ? EN[Math.round(en.reduce((a, b) => a + b[1], 0) / en.length)].toLowerCase() + " en moyenne" : "note-la chaque jour pour voir ta courbe"}</span>${en.length > 1 ? `<svg viewBox="-4 0 298 90" width="100%" height="50" preserveAspectRatio="none" aria-hidden="true"><polyline class="hl" style="stroke:#f5d08c" vector-effect="non-scaling-stroke" points="${line(en.map(([i, v]) => [i, v / 4]))}"/></svg>` : ""}</div></div>
<div class="card st"><div class="row sp"><h2>Tes 52 <i>semaines</i></h2><div class="row" style="gap:0"><button class="ib" data-a="wy" data-n="-1" aria-label="Année précédente">${ic("l")}</button><b>${Y}</b><button class="ib" data-a="wy" data-n="1" aria-label="Année suivante">${ic("r")}</button></div></div><div class="wk">${W.map((w, i) => `<button data-a="open" data-d="${w.s}" class="${t >= w.s && t <= w.e ? "now" : ""}" style="--a:${w.n ? (0.25 + 0.75 * w.n / wm).toFixed(2) : 0.05}" aria-label="Semaine ${i + 1}, ${fmt(w.s, { day: "numeric", month: "long" })}, ${w.n} actions"></button>`).join("")}</div><p class="lab">Un carré par semaine. Plus il brille, plus tu as coché de choses.</p></div>
<div class="card"><h2>Équilibre de vie</h2><div class="row wrap" style="gap:20px;margin-top:12px"><svg viewBox="0 0 120 120" width="136" role="img" aria-label="Répartition par domaine"><circle cx="60" cy="60" r="48" fill="none" stroke="#ffffff16" stroke-width="13"/>${tot ? cnt.filter((c) => c[1]).map((c) => {
        const p = c[1] / tot * 100, s2 = `<circle cx="60" cy="60" r="48" fill="none" stroke="${DOM[c[0]][1]}" stroke-width="13" pathLength="100" stroke-dasharray="${Math.max(0.5, p - (p < 100 ? 1 : 0))} 100" stroke-dashoffset="${-acc}" transform="rotate(-90 60 60)"/>`;
        acc += p;
        return s2;
      }).join("") : ""}<text x="60" y="65" text-anchor="middle" fill="#f8eef8" font-size="15" font-family="Fraunces">${tot ? DOM[top[0]][0] : "À venir"}</text></svg><div>${cnt.map((c) => `<div><span class="dot" style="background:${DOM[c[0]][1]}"></span>${DOM[c[0]][0]} <span class="lab">${c[1]}</span></div>`).join("")}</div></div></div>
<div class="card st"><div class="row sp"><h2>Objectifs</h2><button class="b" data-a="go" data-v="objectifs">Tout voir</button></div>${G.map((g) => `<div class="row">${ring(prog(g), DOM[g.dom]?.[1])}<div>${esc(g.t)}<br><span class="lab">${DOM[g.dom]?.[0]}</span></div></div>`).join("")}</div>
<div class="card st"><h2>Lettre de ton <i>futur toi</i></h2>${lw ? `<p class="let">${esc(S.letters[lw].t)}</p><p class="lab">Semaine du ${fmt(lw, { day: "numeric", month: "long" })}</p>` : '<p class="lab">Un petit mot sur ta semaine, composé à partir de ce que tu as coché.</p>'}<button class="b" data-a="letter" style="justify-self:start">${lw === monday(t) ? "Mettre la lettre à jour" : "Lire ma lettre de la semaine"}</button></div></div></div>`;
    }
  };
  var hab = (h, d) => `<div class="t ${kept(h, d) ? "dn" : ""}">${ck("habit", h.id, kept(h, d), h.t).replace("data-a", `data-d="${d}" data-a`)}<span class="tx"><span>${esc(h.t)}</span>${h.plan?.[dt(d).getDay()] ? `<span class="chip">${esc(h.plan[dt(d).getDay()])}</span>` : ""}</span></div>`;
  function render() {
    if (!ready) return;
    document.body.classList.toggle("no-nav", !!O);
    const f2 = document.activeElement, id = $("#main").contains(f2) ? f2.id : "", pos = id && f2.selectionStart != null ? [f2.selectionStart, f2.selectionEnd] : 0;
    $("#nav").innerHTML = '<span class="brand">Éclore</span>' + Object.entries(NAV).map(([k2, v]) => `<button data-a="go" data-v="${k2}" ${V === k2 ? 'aria-current="page"' : ""}>${ic(k2)}${v}</button>`).join("");
    const m = $("#main");
    m.innerHTML = O ? onboard() : views[V]();
    const k = O ? "o" + O.n : V;
    if (shown !== k) {
      shown = k;
      m.classList.remove("in");
      void m.offsetWidth;
      m.classList.add("in");
      scrollTo(0, 0);
    }
    if (id) {
      const e = document.getElementById(id);
      if (e) {
        e.focus({ preventScroll: true });
        if (pos) try {
          e.setSelectionRange(...pos);
        } catch {
        }
      }
    }
  }
  function parse2(s2, def) {
    let t = s2.trim(), date = def, time = "", part = null, flag = false, m;
    if (/!\s*$/.test(t)) {
      flag = true;
      t = t.replace(/!\s*$/, "");
    }
    if (m = t.match(/(?:^|\s)(?:à\s*)?([01]?\d|2[0-3])\s?(?:h|:)\s?([0-5]\d)?(?=\s|$)/i)) {
      time = pad(m[1]) + ":" + (m[2] || "00");
      t = t.replace(m[0], " ");
    }
    if (/(^|\s)après-demain(?=\s|$)/i.test(t)) {
      date = add(today(), 2);
      t = t.replace(/après-demain/i, "");
    } else if (/(^|\s)demain(?=\s|$)/i.test(t)) {
      date = add(today(), 1);
      t = t.replace(/demain/i, "");
    } else if (m = t.match(new RegExp("(?:^|\\s)(" + JN.join("|") + ")(?=\\s|$)", "i"))) {
      const n = JN.indexOf(m[1].toLowerCase());
      date = add(today(), (n - dt(today()).getDay() + 7) % 7 || 7);
      t = t.replace(m[0], " ");
    }
    if (m = t.match(/(?:^|\s)(?:ce |cet |le )?(matin|après-midi|soir)(?=\s|$)/i)) {
      part = PARTS.findIndex((p) => p.toLowerCase() === m[1].toLowerCase());
      t = t.replace(m[0], " ");
    }
    t = t.replace(/\s+/g, " ").trim() || s2.trim();
    if (time && !date) date = today();
    if (time) part = +time.slice(0, 2) < 12 ? 0 : +time.slice(0, 2) < 18 ? 1 : 2;
    return { t, date: date || null, time, part: part ?? (date === today() ? nowPart() : 0), flag, o: Date.now() };
  }
  function setTask(id, on) {
    const t = S.tasks[id];
    upd("tasks", id, { done: on ? today() : null });
    if (t.step && S.goals[t.goal]) upd("goals", t.goal, { steps: S.goals[t.goal].steps.map((s2) => s2.id === t.step ? { ...s2, d: on } : s2) });
  }
  var split = (id) => id.split("|");
  var F = (l, h) => `<label>${l}${h}</label>`;
  var opt = (o, v) => o.map(([k, l]) => `<option value="${esc(k)}" ${String(k) === String(v ?? "") ? "selected" : ""}>${esc(l)}</option>`).join("");
  var forms = {
    mot() {
      const m = me();
      return ["Mon année", F("Mon mot de l’année", `<input id="d-mot" maxlength="18" required value="${esc(m.mot)}">`) + F("Mon intention", `<input id="d-phrase" maxlength="120" value="${esc(m.phrase)}">`) + F("Mon prénom", `<input id="d-nom" maxlength="30" value="${esc(m.nom)}">`)];
    },
    task(t) {
      return ["Tâche", F("Quoi", `<input id="d-t" required value="${esc(t.t)}">`) + F("Jour", `<input type="date" id="d-date" value="${esc(t.date)}">`) + F("Heure", `<input type="time" id="d-time" value="${esc(t.time)}">`) + F("Moment", `<select id="d-part">${opt(PARTS.map((p, i) => [i, p]), t.part)}</select>`) + F("Objectif lié", `<select id="d-goal">${opt([["", "Aucun"], ...goals().map((g) => [g.id, g.t])], t.goal)}</select>`) + `<label class="row" style="display:flex;min-height:44px"><input type="checkbox" id="d-flag" ${t.flag ? "checked" : ""} style="width:22px;height:22px;accent-color:#f0b0da"><span>Priorité</span></label>`];
    },
    goal(g) {
      return [g.id ? "Modifier l’objectif" : "Nouvel objectif", F("Objectif", `<input id="d-t" required value="${esc(g.t)}">`) + F("Pourquoi c’est important", `<input id="d-why" value="${esc(g.why)}">`) + F("Domaine", `<select id="d-dom">${opt(Object.entries(DOM).map(([k, v]) => [k, v[0]]), g.dom || filt || "joie")}</select>`) + F("Échéance (facultatif)", `<input type="date" id="d-due" value="${esc(g.due)}">`) + F("Cible chiffrée (facultatif)", `<input type="number" inputmode="decimal" min="0" step="any" id="d-target" value="${esc(g.target || "")}">`) + `<div class="row">${F("Unité", `<input id="d-unit" placeholder="livres, $, km" value="${esc(g.unit)}">`)}${F("Avancer de", `<input type="number" min="0" step="any" id="d-step" value="${esc(g.step || 1)}">`)}</div>`];
    },
    habit(h) {
      return [h.id ? "Modifier l’habitude" : "Nouvelle habitude", F("Habitude", `<input id="d-t" required value="${esc(h.t)}">`) + '<p class="lab">Jours prévus, avec une précision si tu veux</p>' + WD.map((n) => `<div class="row"><input type="checkbox" id="d-w${n}" aria-label="${JN[n]}" ${(h.days || WD).includes(n) ? "checked" : ""} style="width:24px;height:24px;accent-color:#f0b0da;flex:none"><span style="flex:0 0 78px">${JN[n]}</span><input id="d-p${n}" aria-label="Précision ${JN[n]}" value="${esc(h.plan?.[n])}"></div>`).join("")];
    },
    vision(v) {
      return [v.id ? "Modifier l’image" : "Nouvelle image", F("Légende", `<input id="d-t" maxlength="60" value="${esc(v.t)}">`) + F(v.img ? "Remplacer la photo" : "Photo (facultatif)", '<input type="file" id="d-file" accept="image/*">') + F("Couleur sans photo", `<select id="d-c">${opt(["Rose lilas", "Pêche", "Bleu lavande", "Menthe", "Or", "Corail"].map((x, i) => [i, x]), v.c ?? 0)}</select>`)];
    }
  };
  var KC = { task: "tasks", goal: "goals", habit: "habits", vision: "vision" };
  function openDlg(k, id, vals) {
    const item = id && S[KC[k]]?.[id] ? { ...S[KC[k]][id], id } : {};
    if (id && !item.id && k !== "mot") return;
    const [t, h] = forms[k](item);
    dl = { k, id };
    const d = $("#dlg");
    d.innerHTML = `<form class="st" data-dlg="1"><h2>${t}</h2>${h}<div class="row wrap sp"><button class="b p" id="d-ok">${{ efface: "Tout effacer", restaure: "Remplacer" }[k] || "Enregistrer"}</button><button type="button" class="b" data-a="close">Annuler</button>${id ? '<button type="button" class="b" data-a="del" style="color:#ffb9b9">Supprimer</button>' : ""}</div></form>`;
    for (const [i, v] of Object.entries(vals || {})) {
      const e = document.getElementById(i);
      if (e && e.type !== "file") e.type === "checkbox" ? e.checked = v : e.value = v;
    }
    if (!d.open) d.showModal();
  }
  var dvals = () => Object.fromEntries([...$("#dlg").querySelectorAll("input:not([type=file]),select")].map((e) => [e.id, e.type === "checkbox" ? e.checked : e.value]));
  $("#dlg").addEventListener("close", () => {
    dl = null;
  });
  async function shrink(f2) {
    const u2 = URL.createObjectURL(f2);
    try {
      const b = new Image();
      b.src = u2;
      await b.decode();
      const r = Math.min(1, 1400 / Math.max(b.naturalWidth, b.naturalHeight)), c = document.createElement("canvas");
      c.width = b.naturalWidth * r;
      c.height = b.naturalHeight * r;
      c.getContext("2d").drawImage(b, 0, 0, c.width, c.height);
      return c.toDataURL("image/jpeg", 0.85);
    } finally {
      URL.revokeObjectURL(u2);
    }
  }
  var saveDlg = async function() {
    const { k, id } = dl, v = dvals(), g = (n) => (v["d-" + n] ?? "").trim?.() ?? "", nid = id || uid(), old = S[KC[k]]?.[id] || { o: Date.now() };
    if (k === "mot") put("meta", "main", { ...S.meta.main, mot: g("mot") || "Élan", phrase: g("phrase"), nom: g("nom") });
    if (k === "task") put("tasks", nid, { ...old, t: g("t"), date: g("date") || null, time: g("time"), part: g("time") ? +g("time").slice(0, 2) < 12 ? 0 : +g("time").slice(0, 2) < 18 ? 1 : 2 : +g("part"), goal: g("goal") || null, step: g("goal") === old.goal ? old.step || null : null, flag: v["d-flag"] });
    if (k === "goal") put("goals", nid, { steps: [], cur: 0, ...old, t: g("t"), why: g("why"), dom: g("dom"), due: g("due"), target: +g("target") || 0, unit: g("unit"), step: +g("step") || 1 });
    if (k === "habit") {
      const days = WD.filter((n) => v["d-w" + n]), plan2 = {};
      WD.forEach((n) => g("p" + n) && (plan2[n] = g("p" + n)));
      put("habits", nid, { ...old, t: g("t"), days: days.length ? days : WD, plan: plan2 });
    }
    if (k === "vision") {
      const f2 = $("#d-file")?.files[0];
      let img = old.img || null;
      if (f2) {
        $("#d-ok").textContent = "Un instant…";
        $("#d-ok").disabled = true;
        try {
          img = await addPhoto(uid(), await shrink(f2));
        } catch (e) {
          $("#d-ok").textContent = "Enregistrer";
          $("#d-ok").disabled = false;
          toast("La photo n’a pas pu être ajoutée. Essaie avec une autre image.");
          $("#dlg").close();
          return;
        }
      }
      if (!g("t") && !img) {
        toast("Ajoute une légende ou une photo.");
        $("#dlg").close();
        return;
      }
      put("vision", nid, { ...old, t: g("t"), c: +g("c"), img });
    }
    $("#dlg").close();
    render();
  };
  function letter() {
    const w = monday(today()), ds = Array.from({ length: 7 }, (_, i) => add(w, i)).filter((d) => d <= today()), T = all("tasks").filter((t) => t.done >= w), act = ds.filter((d) => checks(d) || doneOn(d) || getDay(d).journal).length;
    const H = habits().map((h) => [h.t, ds.filter((d) => kept(h, d)).length]).filter((x) => x[1]).sort((a, b) => b[1] - a[1])[0], G = goals().filter((g) => !g.done && prog(g)).sort((a, b) => prog(b) - prog(a))[0], E = ds.map((d) => getDay(d).energy).filter((x) => x != null), p = (n, s2) => n + " " + s2 + (n > 1 ? "s" : "");
    const L = [`${me().nom ? me().nom + ", c" : "C"}’est moi, un peu plus loin sur le chemin.`];
    if (!act) L.push("Cette semaine est restée silencieuse ici, et ce n’est pas grave. Une semaine calme reste une semaine vécue.");
    else {
      L.push(`Cette semaine, tu as été au rendez-vous ${p(act, "jour")}.`);
      if (T.length) L.push(`Tu as terminé ${p(T.length, "chose")}, dont « ${T[T.length - 1].t} ».`);
      if (H) L.push(H[1] > 1 ? `« ${H[0]} » est revenu ${H[1]} fois : c’est comme ça que les choses s’installent.` : `Tu as aussi pris le temps pour « ${H[0]} ».`);
    }
    if (G) L.push(`« ${G.t} » en est à ${prog(G)} %. Vu d’ici, chaque étape a compté.`);
    if (E.length && E.reduce((a, b) => a + b, 0) / E.length < 1.5) L.push("Ton énergie était basse. Garde de la place pour te reposer.");
    L.push("Pour la suite, choisis une seule chose qui compte, et laisse le reste être simple.");
    put("letters", w, { t: L.join(" ") + "\n\n— toi, un peu plus loin" });
  }
  var jt;
  var jp = null;
  var saveJ = () => {
    clearTimeout(jt);
    if (jp) {
      setDay(jp[0], { journal: jp[1] });
      jp = null;
      const e = $("#jst");
      if (e) e.textContent = "Enregistré.";
    }
  };
  addEventListener("visibilitychange", () => document.hidden && saveJ());
  addEventListener("pagehide", saveJ);
  addEventListener("input", (e) => {
    const t = e.target;
    if (t.id === "journal") {
      jp = [day, t.value];
      clearTimeout(jt);
      jt = setTimeout(saveJ, 600);
      return;
    }
    if (t.id === "energy") {
      $("#enl").textContent = EN[t.value];
      return;
    }
    if ($("#main").contains(t) && t.id) D[t.id] = t.value;
  });
  addEventListener("change", (e) => {
    if (e.target.id === "energy") {
      setDay(day, { energy: +e.target.value });
      e.target.blur();
    }
  });
  var acts = {
    go(b) {
      $("#toast").hidden = true;
      V = b.dataset.v;
      if (V === "jour" || V === "journal") day = today();
    },
    open(b) {
      day = b.dataset.d;
      V = b.dataset.j ? "journal" : "jour";
      shown = "";
    },
    day(b) {
      day = +b.dataset.n ? add(day, +b.dataset.n) : today();
    },
    task(b) {
      tap();
      setTask(b.dataset.id, !S.tasks[b.dataset.id].done);
    },
    totoday(b) {
      upd("tasks", b.dataset.id, { date: today(), part: Math.max(nowPart(), 0) });
      toast("C’est dans ta journée.");
    },
    alltoday() {
      all("tasks").filter((t) => !t.done && t.date && t.date < today()).forEach((t) => upd("tasks", t.id, { date: today() }));
    },
    habit(b) {
      tap();
      const d = b.dataset.d, h = { ...getDay(d).h }, i = b.dataset.id;
      h[i] ? delete h[i] : h[i] = true;
      setDay(d, { h });
    },
    sleep(b) {
      const x = getDay(day).sleep;
      setDay(day, { sleep: x == null ? 7.5 : Math.min(16, Math.max(0, x + +b.dataset.n)) });
    },
    wy(b) {
      wy += +b.dataset.n;
    },
    aff() {
      aff++;
    },
    say() {
      speechSynthesis.cancel();
      const u2 = new SpeechSynthesisUtterance(AFF[(Math.floor(dt(day) / 864e5) + aff) % AFF.length]);
      u2.lang = "fr-FR";
      u2.rate = 0.9;
      speechSynthesis.speak(u2);
    },
    gentle() {
      const m = ofDay(day).filter((t) => !t.done && !t.flag && !t.time);
      if (!m.length) return toast("Il ne reste que l’essentiel.");
      m.forEach((t) => upd("tasks", t.id, { date: add(day, 1) }));
      toast(`${m.length} tâche${m.length > 1 ? "s" : ""} à demain. Repose-toi.`, () => m.forEach((t) => upd("tasks", t.id, { date: t.date })));
    },
    filt(b) {
      filt = b.dataset.v;
    },
    mon(b) {
      const [y, m] = mon.split("-").map(Number), d = new Date(y, m - 1 + +b.dataset.n, 1);
      mon = d.getFullYear() + "-" + pad(d.getMonth() + 1);
    },
    cur(b) {
      const g = S.goals[b.dataset.id];
      upd("goals", b.dataset.id, { cur: Math.max(0, (g.cur || 0) + b.dataset.n * (g.step || 1)) });
    },
    gdone(b) {
      upd("goals", b.dataset.id, { done: !S.goals[b.dataset.id].done });
    },
    step(b) {
      tap();
      const [g, s2] = split(b.dataset.id), on = !S.goals[g].steps.find((x) => x.id === s2).d;
      upd("goals", g, { steps: S.goals[g].steps.map((x) => x.id === s2 ? { ...x, d: on } : x) });
      all("tasks").filter((t) => t.step === s2).forEach((t) => upd("tasks", t.id, { done: on ? today() : null }));
    },
    delstep(b) {
      const [g, s2] = split(b.dataset.id), o = S.goals[g].steps;
      upd("goals", g, { steps: o.filter((x) => x.id !== s2) });
      toast("Étape supprimée.", () => upd("goals", g, { steps: o }));
    },
    stepday(b) {
      const [g, s2] = split(b.dataset.id), x = S.goals[g].steps.find((x2) => x2.id === s2), e = all("tasks").find((t) => t.step === s2 && !t.done);
      e ? upd("tasks", e.id, { date: today() }) : put("tasks", uid(), { t: x.t, date: today(), time: "", part: nowPart(), goal: g, step: s2, o: Date.now() });
      toast("Ajouté à ta journée.");
    },
    letter() {
      letter();
    },
    edit(b) {
      openDlg(b.dataset.k, b.dataset.id);
      return 1;
    },
    close() {
      $("#dlg").close();
      return 1;
    },
    del() {
      const { k, id } = dl, c = KC[k], o = S[c][id];
      put(c, id, null);
      $("#dlg").close();
      toast("Supprimé.", () => put(c, id, o));
    }
  };
  addEventListener("click", (e) => {
    const b = e.target.closest?.("[data-a]");
    if (!b || b.disabled) return;
    saveJ();
    if (!acts[b.dataset.a](b)) render();
  });
  addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && e.target.matches?.("g[data-a]")) {
      e.preventDefault();
      e.target.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    }
  });
  addEventListener("submit", (e) => {
    e.preventDefault();
    const f2 = e.target;
    if (f2.dataset.dlg) return void saveDlg();
    const id = f2.dataset.f, v = $("#" + CSS.escape(id)).value.trim();
    if (!v) return;
    D[id] = "";
    if (id === "newtask") {
      const t = parse2(v, day);
      put("tasks", uid(), t);
      if (t.date !== day) toast("Ajouté au " + fmt(t.date, { weekday: "long", day: "numeric", month: "long" }) + ".");
    } else if (id === "newany") put("tasks", uid(), parse2(v, null));
    else {
      const g = id.slice(5);
      upd("goals", g, { steps: [...S.goals[g].steps || [], { id: uid(), t: v, d: false }] });
    }
    render();
  });
  var page = "";
  var sw = (id, on, l) => `<input type="checkbox" role="switch" class="sw" id="${id}" ${on ? "checked" : ""} aria-label="${l}">`;
  function settings() {
    if (page === "conf") return `<div class="st pol" style="max-width:680px"><button class="b" data-a="conf" data-v="" style="justify-self:start">Retour aux réglages</button><h1>Confidentialité</h1><div class="card">${CONFIDENTIALITE}</div></div>`;
    const p = prefs();
    return `<div class="st" style="max-width:680px"><h1>Réglages</h1>
<div class="card"><h2>Rappels</h2><div class="opt"><span class="g">Le matin, ouvrir ma journée</span><input type="time" id="p-matinH" value="${p.matinH}" aria-label="Heure du matin">${sw("p-matin", p.matin, "Rappel du matin")}</div><div class="opt"><span class="g">Le soir, écrire mon journal</span><input type="time" id="p-soirH" value="${p.soirH}" aria-label="Heure du soir">${sw("p-soir", p.soir, "Rappel du soir")}</div><div class="opt"><span class="g">À l’heure de mes tâches</span>${sw("p-taches", p.taches, "Rappel des tâches")}</div></div>
<div class="card"><h2>Mon année</h2><div class="opt"><span class="g">Prénom, mot et intention</span><button class="b" data-a="edit" data-k="mot">Modifier</button></div></div>
<div class="card st"><h2>Mes données</h2><p class="lab">Tout est gardé sur ton iPhone. Fais une sauvegarde de temps en temps, dans Fichiers par exemple, pour la retrouver sur un autre appareil.</p><div class="row wrap"><button class="b p" data-a="export">Sauvegarder</button><button class="b" data-a="import">Restaurer</button><button class="b" data-a="edit" data-k="efface" style="color:#ffb9b9">Tout effacer</button></div><input type="file" id="imp" accept="application/json,.json" hidden></div>
<div class="card"><h2>À propos</h2><div class="opt"><button class="tx" data-a="conf" data-v="conf">Politique de confidentialité</button></div><div class="opt"><span class="g">Aide et contact</span><span class="lab" style="-webkit-user-select:text;user-select:text;overflow-wrap:anywhere">${esc(SUPPORT)}</span></div><div class="opt"><span class="g">Version</span><span class="lab">${esc("1.0.0")}</span></div></div></div>`;
  }
  forms.efface = () => ["Tout effacer ?", "<p>Tes objectifs, tâches, habitudes, photos et pages de journal seront supprimés de cet iPhone. C’est définitif, sauf si tu as une sauvegarde.</p>"];
  forms.restaure = () => ["Remplacer tes données ?", `<p>La sauvegarde contient ${Object.keys(pendingImport?.S.goals || {}).length} objectifs et ${Object.keys(pendingImport?.S.tasks || {}).length} tâches. Elle remplacera ce qui est dans l’application.</p>`];
  var pendingImport = null;
  var saveBase = saveDlg;
  saveDlg = async function() {
    if (dl.k === "efface") {
      $("#dlg").close();
      for (const c of COL2) S[c] = {};
      await wipe();
      plan(S);
      begin();
      return render();
    }
    if (dl.k === "restaure") {
      const b = pendingImport;
      $("#dlg").close();
      try {
        await restore(b);
        for (const c of COL2) S[c] = b.S[c] || {};
        save(S);
        plan(S);
        toast("Sauvegarde restaurée.");
      } catch {
        toast("La restauration a échoué. Rien n’a été perdu dans le fichier.");
      }
      return render();
    }
    return saveBase();
  };
  Object.assign(acts, {
    conf(b) {
      page = b.dataset.v;
      shown = "";
    },
    import() {
      $("#imp").click();
      return 1;
    },
    export() {
      backup(S).then(share).catch(() => toast("La sauvegarde n’a pas pu être créée."));
      return 1;
    }
  });
  addEventListener("change", async (e) => {
    const t = e.target;
    if (t.id === "imp" && t.files[0]) {
      try {
        pendingImport = parse(await t.files[0].text());
        openDlg("restaure");
      } catch {
        toast("Ce fichier n’est pas une sauvegarde Éclore.");
      }
      t.value = "";
      return;
    }
    if (t.id?.startsWith("p-")) {
      const k = t.id.slice(2), v = t.type === "checkbox" ? t.checked : t.value;
      if (v === true && !await allowed()) {
        t.checked = false;
        return toast("Autorise les notifications dans Réglages, Éclore, Notifications.");
      }
      if (v !== "") put("meta", "prefs", { ...prefs(), [k]: v });
    }
  });
  function begin() {
    O = { n: 0, nom: "", mot: "", phrase: "", g: [], h: [] };
    V = "roue";
    shown = "";
  }
  var pk = (a, i, on, l, c) => `<button class="b" data-a="${a}" data-i="${i}" aria-pressed="${on}">${c ? `<span class="dot" style="background:${c}"></span>` : ""}${l}</button>`;
  function onboard() {
    const n = O.n, P = [
      () => `<h1>Une année qui te <i>ressemble</i></h1><p class="se" style="font-size:19px">Tes envies, tes journées et tes habitudes, réunies dans une roue.</p><label class="st" style="gap:6px"><span class="lab">Comment t’appelles-tu ?</span><input id="o-nom" maxlength="30" autocomplete="given-name" placeholder="Ton prénom (facultatif)" value="${esc(O.nom)}"></label>`,
      () => `<h1>Ton mot de <i>l’année</i></h1><div class="pick">${MOTS.map((m, i) => pk("omot", i, O.mot === m, m)).join("")}</div><label class="st" style="gap:6px"><span class="lab">Ou le tien</span><input id="o-mot" maxlength="18" value="${esc(O.mot)}"></label><label class="st" style="gap:6px"><span class="lab">Ton intention (facultatif)</span><input id="o-phrase" maxlength="120" placeholder="Je construis une vie qui me ressemble." value="${esc(O.phrase)}"></label>`,
      () => `<h1>Que veux-tu <i>construire</i> ?</h1><p class="lab">Choisis ce qui te parle. Tu pourras tout modifier et ajouter les tiens.</p><div class="pick">${OBJECTIFS.map((g, i) => pk("og", i, O.g.includes(i), g.t, DOM[g.dom][1])).join("")}</div>`,
      () => `<h1>Tes petits <i>rituels</i></h1><p class="lab">Deux ou trois suffisent pour commencer.</p><div class="pick">${HABITUDES.map((h, i) => pk("oh", i, O.h.includes(i), h.t)).join("")}</div>`
    ];
    return `<div class="onb"><div class="steps" role="img" aria-label="Étape ${n + 1} sur 4">${P.map((_, i) => `<b class="${i <= n ? "y" : ""}"></b>`).join("")}</div><div class="g">${P[n]()}</div><div class="row sp">${n ? '<button class="b" data-a="on" data-n="-1">Retour</button>' : "<span></span>"}<button class="b p" data-a="on" data-n="1">${n === 3 ? "Ouvrir mon année" : "Continuer"}</button></div></div>`;
  }
  var tog = (a, i) => a.includes(i) ? a.filter((x) => x !== i) : [...a, i];
  Object.assign(acts, {
    omot(b) {
      O.mot = MOTS[b.dataset.i];
    },
    og(b) {
      O.g = tog(O.g, +b.dataset.i);
    },
    oh(b) {
      O.h = tog(O.h, +b.dataset.i);
    },
    on(b) {
      O.n += +b.dataset.n;
      if (O.n < 4) return;
      const now = Date.now();
      S.meta.main = { nom: O.nom.trim(), mot: O.mot.trim() || "Élan", phrase: O.phrase.trim() || "Je construis une vie qui me ressemble.", ok: true };
      O.g.forEach((i, k) => {
        const { steps, ...g } = OBJECTIFS[i];
        S.goals[uid()] = { cur: 0, why: "", due: "", ...g, o: now + k, steps: (steps || []).map((t) => ({ id: uid(), t, d: false })) };
      });
      O.h.forEach((i, k) => {
        const h = HABITUDES[i];
        S.habits[uid()] = { t: h.t, days: h.days || WD, plan: {}, o: now + k };
      });
      O = null;
      V = "roue";
      save(S);
      tap();
    }
  });
  addEventListener("input", (e) => {
    if (O && e.target.id?.startsWith("o-")) O[e.target.id.slice(2)] = e.target.value;
  });
  var wake = () => {
    if (last !== today()) {
      if (day === last) day = today();
      last = today();
      render();
    }
  };
  addEventListener("visibilitychange", () => document.hidden ? flush() : wake());
  onError(() => toast("L’enregistrement a échoué. Vérifie l’espace libre de ton iPhone."));
  (async () => {
    const d = await load();
    for (const c of COL2) S[c] = d[c] || {};
    await loadPhotos(all("vision").map((v) => v.img).filter(Boolean));
    if (!S.meta.main?.ok) begin();
    ready = true;
    render();
    $("#load").remove();
    start((v) => {
      if (O) return;
      V = v;
      day = today();
      render();
    }, () => {
      saveJ();
      flush();
    }, wake);
    plan(S);
  })();
})();
